import {
	type PlanningContext,
	type PlanningResult,
	type Task,
	type TaskStatus,
} from "./types";
import { PlanningError } from "./errors";
import { generatePlan, hasSeriousIssues, addMetadata } from "./llm";
import { ReflectionService } from "./reflection";
import { TaskManager } from "../tasks/manager";
import { TaskQueueService } from "../tasks/queue";
import { ExecutionAgent } from "../execution/agent";
import { MemoryService } from "../memory/types";
import { EventEmitter } from "events";
import { LLMService } from "@/app/services/llm/types";
import { ClientLLMService } from "@/app/services/llm/client-service";

export class PlanningService extends EventEmitter {
	private reflectionService: ReflectionService;
	private taskManager: TaskManager;
	private taskQueue: TaskQueueService;
	private executionAgent: ExecutionAgent;
	private currentPlan: PlanningResult | null = null;
	private llmService: LLMService;

	constructor(private memoryService: MemoryService) {
		super();
		this.llmService = new ClientLLMService();
		this.reflectionService = new ReflectionService(this.llmService);
		this.taskManager = new TaskManager();
		this.executionAgent = new ExecutionAgent(this.memoryService);
		this.taskQueue = new TaskQueueService(
			this.taskManager,
			this.executionAgent,
		);

		this.setupEventListeners();
	}

	private setupEventListeners() {
		// 监听任务状态变化
		this.taskManager.on("taskUpdated", (task) => {
			this.updatePlanTaskStatus(task.id, task.status);
		});

		this.taskQueue.on("taskFailed", ({ task, error }) => {
			console.error(`Task ${task.id} failed:`, error);
			this.handleTaskFailure(task, error);
		});

		this.taskManager.on("taskCompleted", (task) => {
			this.checkPlanCompletion();
		});
	}

	async createPlan(context: PlanningContext): Promise<PlanningResult> {
		const startTime = Date.now();

		try {
			// 1. 使用 LLM 生成初始计划
			const initialPlan = await generatePlan(context, this.llmService);

			// 2. 反思和优化
			const reflection = await this.reflectionService.reflect(initialPlan);

			// 3. 如果需要，进行优化
			let finalPlan = initialPlan;
			if (reflection.confidence < 0.8 || hasSeriousIssues(reflection)) {
				finalPlan = await this.reflectionService.refine(
					initialPlan,
					reflection,
				);
			}

			// 4. 注册任务到任务管理器
			this.registerTasks(finalPlan);

			// 5. 添加元数据并保存当前计划
			this.currentPlan = addMetadata(finalPlan, context, startTime);

			return this.currentPlan;
		} catch (error) {
			throw new PlanningError("Failed to create plan", error as Error);
		}
	}

	// 注册任务到任务管理器
	private registerTasks(plan: PlanningResult): void {
		console.log("[PlanningService] Registering tasks from plan:", plan);

		plan.taskGroups.forEach((group) => {
			console.log(`[PlanningService] Processing group ${group.id}`);
			group.tasks.forEach((task) => {
				console.log(
					`[PlanningService] Registering task ${task.id} in group ${group.id}`,
				);
				const convertedTask: import("../tasks/types").Task = {
					...task,
					groupId: group.id,
					status: task.status as import("../tasks/types").TaskStatus,
				};
				this.taskManager.addTask(convertedTask);
			});
		});

		console.log(
			"[PlanningService] Current plan after registration:",
			this.currentPlan,
		);
	}

	// 批准任务
	async approveTask(taskId: string): Promise<void> {
		console.log(`[PlanningService] Attempting to approve task: ${taskId}`);

		const task = this.findTask(taskId);
		if (!task) {
			console.error(`[PlanningService] Task not found: ${taskId}`);
			console.log("[PlanningService] Current plan:", this.currentPlan);
			throw new Error(`Task ${taskId} not found`);
		}

		try {
			console.log(`[PlanningService] Found task:`, task);
			await this.validateTaskApproval(task);

			// 转换任务类型
			const convertedTask: import("../tasks/types").Task = {
				...task,
				status: task.status as import("../tasks/types").TaskStatus,
			};

			console.log(`[PlanningService] Converted task:`, convertedTask);
			this.taskQueue.enqueueTask(convertedTask);
			console.log(`[PlanningService] Task successfully enqueued`);
		} catch (error) {
			console.error(`[PlanningService] Task approval failed:`, error);
			throw new Error(
				`Failed to approve task: ${error instanceof Error ? error.message : "Unknown error"}`,
			);
		}
	}

	// 拒绝任务
	async rejectTask(taskId: string, reason?: string): Promise<void> {
		const task = this.findTask(taskId);
		if (!task) throw new Error(`Task ${taskId} not found`);

		this.taskManager.updateTaskStatus(taskId, "failed", { reason });
		await this.handleTaskRejection(task, reason);
	}

	// 验证任务是否可以被批准
	private async validateTaskApproval(task: Task): Promise<void> {
		// 检查依赖任务是否已完成
		const unfinishedDeps = task.dependencies.filter(
			(depId) => !this.taskManager.isTaskCompleted(depId),
		);

		if (unfinishedDeps.length > 0) {
			throw new Error(
				`Cannot approve task: Dependencies not completed: ${unfinishedDeps.join(", ")}`,
			);
		}
	}

	// 处理任务失败
	private async handleTaskFailure(task: Task, error: Error): Promise<void> {
		// 1. 更新任务状态
		this.taskManager.updateTaskStatus(task.id, "failed", {
			error: error.message,
		});

		// 2. 记录失败原因
		await this.memoryService.storeMemory({
			id: `${task.id}-failure-${Date.now()}`,
			type: "error",
			content: error.message,
			timestamp: new Date().toISOString(),
		});

		// 3. 通知依赖此任务的其他任务
		this.notifyDependentTasks(task.id, "failed");
	}

	// 处理任务拒绝
	private async handleTaskRejection(
		task: Task,
		reason?: string,
	): Promise<void> {
		// 1. 记录拒绝原因
		await this.memoryService.storeMemory({
			id: `${task.id}-rejection-${Date.now()}`,
			type: "error",
			content: reason,
		});

		// 2. 通知依赖此任务的其他任务
		this.notifyDependentTasks(task.id, "rejected");
	}

	// 通知依赖任务
	private notifyDependentTasks(taskId: string, status: TaskStatus): void {
		if (!this.currentPlan) return;

		this.currentPlan.taskGroups.forEach((group) => {
			group.tasks.forEach((task) => {
				if (task.dependencies.includes(taskId)) {
					this.taskManager.updateTaskStatus(task.id, "blocked" as TaskStatus, {
						blockedBy: taskId,
						reason: `Dependency task ${taskId} ${status}`,
					});
				}
			});
		});
	}

	// 检查计划完成情况
	private checkPlanCompletion(): void {
		if (!this.currentPlan) return;

		const allTasks = this.currentPlan.taskGroups.flatMap((g) => g.tasks);
		const isCompleted = allTasks.every(
			(task) => this.taskManager.getTaskStatus(task.id) === "completed",
		);

		if (isCompleted) {
			this.emit("planCompleted", this.currentPlan);
		}
	}

	// 获取计划状态
	getPlanStatus(): {
		plan: PlanningResult | null;
		queueStatus: ReturnType<TaskQueueService["getStatus"]>;
		completionRate: number;
	} {
		if (!this.currentPlan) {
			return {
				plan: null,
				queueStatus: this.taskQueue.getStatus(),
				completionRate: 0,
			};
		}

		const allTasks = this.currentPlan.taskGroups.flatMap((g) => g.tasks);
		const completedTasks = allTasks.filter(
			(task) => this.taskManager.getTaskStatus(task.id) === "completed",
		);

		return {
			plan: this.currentPlan,
			queueStatus: this.taskQueue.getStatus(),
			completionRate: completedTasks.length / allTasks.length,
		};
	}

	// 暂停执行
	pauseExecution(): void {
		this.taskQueue.pause();
	}

	// 恢复执行
	resumeExecution(): void {
		this.taskQueue.resume();
	}

	private updatePlanTaskStatus(taskId: string, status: TaskStatus): void {
		if (!this.currentPlan) return;

		for (const group of this.currentPlan.taskGroups) {
			const task = group.tasks.find((t) => t.id === taskId);
			if (task) {
				task.status = status;
				break;
			}
		}
	}

	private findTask(taskId: string): Task | null {
		if (!this.currentPlan) {
			console.log("[PlanningService] No current plan available");
			return null;
		}

		console.log(
			`[PlanningService] Searching for task ${taskId} in plan:`,
			this.currentPlan.taskGroups.map((g) => ({
				groupId: g.id,
				tasks: g.tasks.map((t) => t.id),
			})),
		);

		for (const group of this.currentPlan.taskGroups) {
			const task = group.tasks.find((t) => t.id === taskId);
			if (task) {
				console.log(`[PlanningService] Found task in group ${group.id}:`, task);
				return task;
			}
		}

		console.log(`[PlanningService] Task ${taskId} not found in any group`);
		return null;
	}

	// 清理当前状态
	clear(): void {
		this.currentPlan = null;
		this.taskManager.clear(); // 需要在 TaskManager 中实现
		this.taskQueue.clear(); // 需要在 TaskQueue 中实现
	}
}

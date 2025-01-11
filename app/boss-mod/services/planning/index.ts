import type { BaseTask, PlanningResult, TaskStatus } from "../../types";
import type { ModelType } from "../../components/agent-control/AgentControlPanel";
import { PlanningError } from "./errors";
import { generatePlan, addMetadata } from "./llm";
import { ReflectionService } from "./reflection";
import { TaskManager } from "../tasks/manager";
import { TaskQueueService } from "../tasks/queue";
import { ExecutionAgent } from "../execution/agent";
import type { MemoryService } from "../memory/types";
import { EventEmitter } from "events";
import { LLMService } from "@/app/services/llm/types";
import { ClientLLMService } from "@/app/services/llm/client-service";
import { useConcurrencyStore } from "../../stores/concurrency";
import { generateId } from "../../utils/common";

// 定义 Planning 相关类型
export interface PlanningContext {
	goal: string;
	projectId: string;
	model: ModelType;
	constraints?: {
		background?: string;
		audience?: string;
		language?: string;
		style?: string;
	};
}

export interface Task extends BaseTask {
	groupId: string;
	subTasks?: Task[];
}

export class PlanningService extends EventEmitter {
	private reflectionService: ReflectionService;
	private currentPlan: PlanningResult | null = null;
	private taskIdCounter = 0;

	constructor(
		private memoryService: MemoryService,
		private taskManager: TaskManager,
		private executionAgent: ExecutionAgent,
		private taskQueue: TaskQueueService,
		private llmService: LLMService,
	) {
		super();
		this.reflectionService = new ReflectionService(this.llmService);
		this.setupEventListeners();
	}

	private setupEventListeners() {
		// 监听任务状态变化
		this.taskManager.on("taskUpdated", (task) => {
			this.updatePlanTaskStatus(task.id, task.status);
		});

		this.taskQueue.on("taskStarted", (task) => {
			this.updatePlanTaskStatus(task.id, "running");
		});

		this.taskQueue.on("taskCompleted", (task) => {
			this.updatePlanTaskStatus(task.id, "completed");
			this.checkPlanCompletion();
		});

		this.taskQueue.on("taskFailed", ({ task, error }) => {
			this.updatePlanTaskStatus(task.id, "failed");
			this.handleTaskFailure(task, error);
		});
	}

	private getProjectId(context: PlanningContext): string {
		const generateId = () => {
			// 开头为 project-, 后面是5为数字
			const id = `project-${Math.floor(Math.random() * 100000)
				.toString()
				.padStart(5, "0")}`;

			context.projectId = id;
			this.emit("projectIdGenerated", id);
			return id;
		};

		// 如果存在 projectId，则返回 projectId
		if (context.projectId) {
			return context.projectId;
		}
		//  不然随机生成一个
		return generateId();
	}

	async createPlan(context: PlanningContext): Promise<PlanningResult> {
		const startTime = Date.now();

		console.log("[PlanningService] Creating plan with context:", context);

		try {
			// 1. 用 LLM 生成初始计划
			let initialPlan = await generatePlan(context, this.llmService);
			console.log("[PlanningService] Initial plan:", initialPlan);

			const projectId = this.getProjectId(context);

			// 2. 重新分配ID并重建依赖关系
			initialPlan = this.reassignTaskIds(initialPlan);
			console.log("[PlanningService] Reassigned task IDs:", initialPlan);

			// // 3. 反思和优化
			// const reflection = await this.reflectionService.reflect(initialPlan);

			// // 4. 如果需要，进
			// let finalPlan = initialPlan;
			// if (reflection.confidence < 0.8 || hasSeriousIssues(reflection)) {
			// 	finalPlan = await this.reflectionService.refine(
			// 		initialPlan,
			// 		reflection,
			// 	);
			// }

			// 5. 注任务到任务管理器
			this.registerTasks(initialPlan);

			// 6. 添加元数据并保存当前计划
			this.currentPlan = addMetadata(initialPlan, context, startTime);

			this.emit("projectPlancreated", projectId, this.currentPlan);

			return this.currentPlan;
		} catch (error) {
			throw new PlanningError("Failed to create plan", error as Error);
		}
	}

	// 注册任务到任务管理器
	private registerTasks(plan: PlanningResult): void {
		console.log("[PlanningService] Starting to register tasks from plan");

		plan.taskGroups.forEach((group) => {
			group.tasks.forEach((task) => {
				// 确保所有必要字段都存在
				const convertedTask: Task = {
					id: task.id,
					title: task.title,
					description: task.description,
					type: task.type,
					status: task.status || "pending",
					dependencies: task.dependencies || [],
					metadata: task.metadata || {},
					groupId: group.id,
					subTasks: task.subTasks || [],
				};

				try {
					// 验证转换后的任务
					if (!this.validateTask(convertedTask)) {
						throw new Error(`Invalid task data for ${task.id}`);
					}

					// 移除这里的日志，因为 TaskManager.addTask 已经有详细日志
					this.taskManager.addTask(convertedTask);
				} catch (error) {
					console.error(
						`[PlanningService] Failed to register task ${task.id}:`,
						error,
					);
				}
			});
		});

		// 添加总结日志
		console.log("[PlanningService] Completed registering tasks");
	}

	// 添加任务验证方法
	private validateTask(task: Task): boolean {
		return (
			!!task.id &&
			!!task.title &&
			!!task.description &&
			!!task.type &&
			!!task.status &&
			Array.isArray(task.dependencies) &&
			!!task.groupId
		);
	}

	// 批准任务 - 公共方法
	async approveTask(taskId: string): Promise<void> {
		console.log(`[PlanningService] Attempting to approve task: ${taskId}`);

		const task = this.findTask(taskId);
		if (!task) {
			console.error(`[PlanningService] Task not found: ${taskId}`);
			throw new Error(`Task ${taskId} not found`);
		}

		console.log(`[PlanningService] Found task:`, task);

		try {
			// 验证任务是否可以被批准
			console.log(`[PlanningService] Validating task approval for ${taskId}`);
			await this.validateTaskApproval(task);
			console.log(`[PlanningService] Task ${taskId} validation passed`);

			// 确保任务已注册到 TaskManager 并且状态正确
			const existingTask = this.taskManager.getTask(taskId);
			console.log(
				`[PlanningService] Existing task in TaskManager:`,
				existingTask,
			);

			if (!existingTask) {
				console.log(
					`[PlanningService] Registering new task to TaskManager:`,
					task,
				);
				this.taskManager.addTask({
					...task,
					status: "pending" as TaskStatus,
				});
			}

			// 更新任务状态为已批准
			console.log(
				`[PlanningService] Updating task ${taskId} status to approved`,
			);
			this.taskManager.updateTaskStatus(taskId, "approved");
			console.log(`[PlanningService] Task ${taskId} approved successfully`);

			// 打印最终状态
			const finalTask = this.taskManager.getTask(taskId);
			console.log(`[PlanningService] Final task state:`, finalTask);
		} catch (error) {
			const errorMessage =
				error instanceof Error ? error.message : "Unknown error";
			console.error(`[PlanningService] Task approval failed:`, {
				taskId,
				error: errorMessage,
				stack: error instanceof Error ? error.stack : undefined,
			});
			throw new Error(`Failed to approve task: ${errorMessage}`);
		}
	}

	// 拒绝任务
	async rejectTask(taskId: string, reason?: string): Promise<void> {
		console.log(`[PlanningService] Attempting to reject task: ${taskId}`);

		const task = this.findTask(taskId);
		if (!task) {
			console.error(`[PlanningService] Task not found: ${taskId}`);
			throw new Error(`Task ${taskId} not found`);
		}

		try {
			// 找到所有依赖此任务的任���
			const dependentTasks = this.findDependentTasks(taskId);
			console.log(`[PlanningService] Found dependent tasks:`, dependentTasks);

			// 使用 rejectSingleTask 方法
			await this.rejectSingleTask(task, reason);

			// 通知依赖此任务的其他任务
			for (const depTask of dependentTasks) {
				await this.rejectSingleTask(
					depTask,
					`Dependency task ${task.id} was rejected`,
				);
			}

			console.log(
				`[PlanningService] Task and dependencies rejected successfully`,
			);
		} catch (error) {
			console.error(`[PlanningService] Task rejection failed:`, error);
			throw new Error(
				`Failed to reject task: ${error instanceof Error ? error.message : "Unknown error"}`,
			);
		}
	}

	// 验证任务是否可以被批准
	private async validateTaskApproval(task: Task): Promise<void> {
		console.log(`[PlanningService] Validating task approval for ${task.id}`);
		console.log(`[PlanningService] Dependencies:`, task.dependencies);

		// 检查依赖任务是否被批准
		const unapprovedDeps = task.dependencies.filter((depId) => {
			const isApproved = this.isTaskApproved(depId);
			console.log(
				`[PlanningService] Checking dependency ${depId}: ${isApproved ? "approved" : "not approved"}`,
			);
			return !isApproved;
		});

		if (unapprovedDeps.length > 0) {
			console.log(`[PlanningService] Unapproved dependencies:`, unapprovedDeps);
			throw new Error(
				`Cannot approve task: Dependencies not approved: ${unapprovedDeps.join(", ")}`,
			);
		}

		console.log(`[PlanningService] Task validation successful`);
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

		// 3. 通依赖此任务的他任务
		this.notifyDependentTasks(task.id, "failed");
	}

	// 处理任务拒绝
	private async handleTaskRejection(
		task: Task,
		reason?: string,
	): Promise<void> {
		// 1. 记录拒原因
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
		console.log("[PlanningService] Pausing execution");
		this.taskQueue.pause();
	}

	// 恢复执行
	resumeExecution(): void {
		console.log("[PlanningService] Resuming execution");
		this.taskQueue.resume();
	}

	private updatePlanTaskStatus(taskId: string, status: TaskStatus): void {
		if (!this.currentPlan) return;

		this.currentPlan = {
			...this.currentPlan,
			taskGroups: this.currentPlan.taskGroups.map((group) => ({
				...group,
				tasks: group.tasks.map((task) =>
					task.id === taskId ? { ...task, status } : task,
				),
			})),
		};

		// 触发状态更新事件
		this.emit("planStateUpdated", this.currentPlan);
	}

	private findTask(taskId: string): Task | undefined {
		if (!this.currentPlan) return undefined;

		for (const group of this.currentPlan.taskGroups) {
			const task = group.tasks.find((t) => t.id === taskId);
			if (task) {
				return {
					...task,
					groupId: group.id,
				};
			}
		}
		return undefined;
	}

	// 恢复计划状态
	restorePlan(plan: PlanningResult): void {
		console.log("[PlanningService] Restoring plan:", plan);

		// 设置当前计划
		this.currentPlan = plan;

		// 先清理现有任务
		this.taskManager.clear();

		this.registerTasks(plan);

		// 验证恢复结果
		const restoredTasks = this.taskManager.getAllTasks();
		console.log(
			"[PlanningService] Plan restoration complete. Tasks:",
			restoredTasks,
		);
	}

	// 清理当前状态
	clear(): void {
		this.currentPlan = null;
		this.taskIdCounter = 0;
		this.taskManager.clear();
	}
	// 重新分配任务ID
	private reassignTaskIds(plan: PlanningResult): PlanningResult {
		// 创建一个映射来存储旧ID到新ID的对应关系
		const idMapping: Record<string, string> = {};

		// 首先创建ID映射
		plan.taskGroups.forEach((group) => {
			group.tasks.forEach((task) => {
				idMapping[task.id] = generateId("task", task.id);
			});
		});

		return {
			...plan,
			taskGroups: plan.taskGroups.map((group) => ({
				...group,
				id: generateId("group", group.id),
				tasks: group.tasks.map((task) => ({
					...task,
					id: idMapping[task.id],
					// 更新依赖关系中的ID
					dependencies: task.dependencies.map(
						(depId) => idMapping[depId] || depId,
					),
				})),
			})),
		};
	}

	private async rejectSingleTask(task: Task, reason?: string): Promise<void> {
		console.log(`[PlanningService] Rejecting single task: ${task.id}`);

		// 新任务状态
		this.taskManager.updateTaskStatus(task.id, "rejected", { reason });
		console.log(
			`[PlanningService] Task ${task.id} rejected with reason: ${reason}`,
		);
	}

	// 查找依赖指定任务的所有任务
	private findDependentTasks(taskId: string): Task[] {
		if (!this.currentPlan) return [];

		const result: Task[] = [];
		const visited = new Set<string>();

		const findDependents = (id: string) => {
			if (visited.has(id)) return;
			visited.add(id);

			this.currentPlan!.taskGroups.forEach((group) => {
				group.tasks.forEach((task) => {
					if (task.dependencies.includes(id)) {
						result.push(task);
						findDependents(task.id);
					}
				});
			});
		};

		findDependents(taskId);
		return result;
	}

	// 获取所有批准未执行的任务
	getApprovedTasks(): Task[] {
		if (!this.currentPlan) return [];

		return this.currentPlan.taskGroups
			.flatMap((group) =>
				group.tasks.map((task) => ({
					...task,
					groupId: group.id,
				})),
			)
			.filter(
				(task) =>
					task.status === "approved" && !this.taskQueue.isTaskQueued(task.id),
			);
	}

	// 添加调试方法
	debugPlanState(): void {
		console.log("[PlanningService] Current plan state:");
		if (this.currentPlan) {
			this.currentPlan.taskGroups.forEach((group) => {
				console.log(`Group ${group.id}:`, {
					tasks: group.tasks.map((task) => ({
						id: task.id,
						status: task.status,
						title: task.title,
						dependencies: task.dependencies,
					})),
				});
			});
		} else {
			console.log("[PlanningService] No current plan");
		}

		// 输出任务队列状态
		console.log(
			"[PlanningService] TaskQueue state:",
			this.taskQueue.getStatus(),
		);
	}

	// 添加辅助方法
	isTaskApproved(taskId: string): boolean {
		return this.taskManager.isTaskApproved(taskId);
	}

	// 公共方法获取所有任务
	getAllTasks(): Task[] {
		if (!this.currentPlan) return [];

		return this.currentPlan.taskGroups.flatMap((group) =>
			group.tasks.map((task) => ({
				...task,
				groupId: group.id,
			})),
		);
	}
}

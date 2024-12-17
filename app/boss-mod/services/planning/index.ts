import type { BaseTask, PlanningResult, TaskStatus } from "../../types";
import type { ModelType } from "../../components/agent-control/AgentControlPanel";
import { PlanningError } from "./errors";
import { generatePlan, hasSeriousIssues, addMetadata } from "./llm";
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

	async createPlan(context: PlanningContext): Promise<PlanningResult> {
		const startTime = Date.now();

		try {
			// 1. 用 LLM 生成初始计划
			let initialPlan = await generatePlan(context, this.llmService);

			// 2. 重新分配ID并重建依赖关系
			initialPlan = this.reassignTaskIds(initialPlan);
			initialPlan = this.rebuildDependencies(initialPlan);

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

			return this.currentPlan;
		} catch (error) {
			throw new PlanningError("Failed to create plan", error as Error);
		}
	}

	// 注册任务到任务管理器
	private registerTasks(plan: PlanningResult): void {
		console.log("[PlanningService] Registering tasks from plan:", plan);

		plan.taskGroups.forEach((group) => {
			group.tasks.forEach((task) => {
				const convertedTask: Task = {
					...task,
					groupId: group.id,
					status: task.status as TaskStatus,
				};

				try {
					this.taskManager.addTask(convertedTask);
				} catch (error) {
					console.error(
						`[PlanningService] Failed to register task ${task.id}:`,
						error,
					);
				}
			});
		});
	}

	// 批准任务
	async approveTask(taskId: string): Promise<void> {
		console.log(`[PlanningService] Attempting to approve task: ${taskId}`);

		const task = this.findTask(taskId);
		if (!task) {
			console.error(`[PlanningService] Task not found: ${taskId}`);
			throw new Error(`Task ${taskId} not found`);
		}

		try {
			console.log(`[PlanningService] Found task:`, task);
			await this.approveSingleTask(task);
			console.log(`[PlanningService] Task approved successfully`);
		} catch (error) {
			console.error(`[PlanningService] Task approval failed:`, error);
			throw new Error(
				`Failed to approve task: ${error instanceof Error ? error.message : "Unknown error"}`,
			);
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
			// 找到所有依赖此任务的任务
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

	// 执行已批准的任务
	async executeTask(taskId: string): Promise<void> {
		console.log("[PlanningService] Executing task:", taskId);
		const task = this.findTask(taskId);

		if (!task) {
			throw new Error(`Task ${taskId} not found`);
		}

		if (task.status !== "approved") {
			throw new Error(`Task ${taskId} is not approved`);
		}

		if (this.taskQueue.isTaskQueued(taskId)) {
			console.log(`[PlanningService] Task ${taskId} is already queued`);
			return;
		}

		// 更新任务状态为 running
		this.updatePlanTaskStatus(taskId, "running");

		// 转换为执行任务
		const queueTask: Task = {
			...task,
			status: "running" as TaskStatus,
		};
		this.taskQueue.enqueueTask(queueTask);
	}

	// 验证任务是否可以被批准
	private async validateTaskApproval(task: Task): Promise<void> {
		console.log(`[PlanningService] Validating task approval for ${task.id}`);
		console.log(`[PlanningService] Dependencies:`, task.dependencies);

		// 检查依赖任务被批准
		const unapprovedDeps = task.dependencies.filter((depId) => {
			const depTask = this.findTask(depId);
			console.log(`[PlanningService] Checking dependency ${depId}:`, depTask);
			return !depTask || depTask.status !== "approved";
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
		this.taskQueue.clear();
	}

	// 重新分配任务ID
	private reassignTaskIds(plan: PlanningResult): PlanningResult {
		return {
			...plan,
			taskGroups: plan.taskGroups.map((group) => ({
				...group,
				id: generateId("group"),
				tasks: group.tasks.map((task) => ({
					...task,
					id: generateId("task"),
				})),
			})),
		};
	}

	// 按优先级排序任务
	private sortTasksByPriority(tasks: Task[]): Task[] {
		return tasks.sort((a, b) => {
			// 优先级数字越小越优先
			const priorityDiff = (a.priority || 5) - (b.priority || 5);
			if (priorityDiff !== 0) return priorityDiff;

			// 如果优先级相同，有依赖的任务排在后面
			const aDeps = a.dependencies.length;
			const bDeps = b.dependencies.length;
			if (aDeps !== bDeps) return aDeps - bDeps;

			// 如果依赖数也相同，保持原顺序
			return 0;
		});
	}

	// 重建依赖关系
	private rebuildDependencies(plan: PlanningResult): PlanningResult {
		const idMap = new Map<string, string>();

		// 创建ID映射
		plan.taskGroups.forEach((group) => {
			group.tasks.forEach((task) => {
				if (task.id) {
					idMap.set(task.id, task.id);
				}
			});
		});

		return {
			...plan,
			taskGroups: plan.taskGroups.map((group) => ({
				...group,
				tasks: group.tasks.map((task) => ({
					...task,
					dependencies: task.dependencies
						.map((depId) => idMap.get(depId))
						.filter((id): id is string => id !== undefined),
				})),
			})),
		};
	}

	// 修改任务批准方法
	private async approveSingleTask(task: Task): Promise<void> {
		console.log(`[PlanningService] Approving single task: ${task.id}`);
		await this.validateTaskApproval(task);

		// 确保任务已注册到 TaskManager
		if (!this.taskManager.getTask(task.id)) {
			console.log(
				`[PlanningService] Task ${task.id} not found in TaskManager, registering...`,
			);
			const convertedTask: Task = {
				...task,
				status: "pending" as TaskStatus,
			};
			this.taskManager.addTask(convertedTask);
		}

		// 更新任务状态
		this.taskManager.updateTaskStatus(task.id, "approved");
		console.log(`[PlanningService] Task ${task.id} approved`);

		// 验证状态更新
		const updatedTask = this.taskManager.getTask(task.id);
		console.log(`[PlanningService] Updated task state:`, updatedTask);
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

	// 检查任务是否在队列中
	isTaskQueued(taskId: string): boolean {
		return this.taskQueue.isTaskQueued(taskId);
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

import {
	type PlanningContext,
	type PlanningResult,
	type Task,
	type TaskStatus,
	type TaskGroup,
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
import { useConcurrencyStore } from "../../stores/concurrency";

export class PlanningService extends EventEmitter {
	private reflectionService: ReflectionService;
	private taskManager: TaskManager;
	private taskQueue: TaskQueueService;
	private executionAgent: ExecutionAgent;
	private currentPlan: PlanningResult | null = null;
	private llmService: LLMService;
	private taskIdCounter = 0;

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
			// 1. 用 LLM 生成初始计划
			let initialPlan = await generatePlan(context, this.llmService);

			// 2. 重新分配ID并重建依赖关系
			initialPlan = this.reassignTaskIds(initialPlan);
			initialPlan = this.rebuildDependencies(initialPlan);

			// 3. 反思和优化
			const reflection = await this.reflectionService.reflect(initialPlan);

			// 4. 如果需要，进行优化
			let finalPlan = initialPlan;
			if (reflection.confidence < 0.8 || hasSeriousIssues(reflection)) {
				finalPlan = await this.reflectionService.refine(
					initialPlan,
					reflection,
				);
			}

			// 5. 注册任务到任务管理器
			this.registerTasks(finalPlan);

			// 6. 添加元数据并保存当前计划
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
			throw new Error(`Task ${taskId} not found`);
		}

		try {
			console.log(`[PlanningService] Found task:`, task);
			await this.validateTaskApproval(task);

			// 更新任务状态
			this.taskManager.updateTaskStatus(task.id, "approved");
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

			// 更新任务状态
			this.taskManager.updateTaskStatus(task.id, "rejected", { reason });

			// 级联更新依赖任务状态
			for (const depTask of dependentTasks) {
				this.taskManager.updateTaskStatus(depTask.id, "rejected", {
					reason: `Dependency task ${task.id} was rejected`,
					cascadeRejection: true,
				});
			}

			// 记录拒绝原因
			await this.memoryService.storeMemory({
				id: `${task.id}-rejection-${Date.now()}`,
				type: "error",
				content: reason || "Task rejected",
				taskContext: {
					taskId: task.id,
					taskType: "rejection",
					problemDomain: "task_management",
					toolsUsed: [],
				},
				relationships: {
					relatedTasks: dependentTasks.map((t) => t.id),
					dependencies: task.dependencies,
					concepts: ["task_rejection", "dependency_management"],
				},
				metadata: {
					importance: 1,
					useCount: 0,
					lastAccessed: new Date().toISOString(),
					successRate: 0,
					tags: ["rejection", "task_management"],
				},
			});
		} catch (error) {
			console.error(`[PlanningService] Task rejection failed:`, error);
			throw error;
		}
	}

	// 执行已批准的任务
	async executeTask(taskId: string): Promise<void> {
		const task = this.findTask(taskId);
		if (!task) throw new Error(`Task ${taskId} not found`);

		const currentConcurrency =
			useConcurrencyStore.getState().currentConcurrency;
		const runningTasks = this.taskQueue.getRunningTasks();

		if (runningTasks.length >= currentConcurrency) {
			console.log(
				`[PlanningService] Max concurrency (${currentConcurrency}) reached, task queued`,
			);
			this.taskQueue.enqueueTask(task);
			return;
		}

		if (task.status !== "approved") {
			throw new Error(`Task ${taskId} must be approved before execution`);
		}

		// 将任务加入执行队列
		this.taskQueue.enqueueTask(task);
	}

	// 验证任务是否可以被批准
	private async validateTaskApproval(task: Task): Promise<void> {
		console.log(`[PlanningService] Validating task approval for ${task.id}`);
		console.log(`[PlanningService] Dependencies:`, task.dependencies);

		// 检查依赖任务是否已被批准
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

	// 添加恢复计划的方法
	restorePlan(plan: PlanningResult): void {
		console.log("[PlanningService] Restoring plan:", plan);
		this.currentPlan = plan;
		this.registerTasks(plan);
	}

	// 修改 clear 方法
	clear(): void {
		console.log("[PlanningService] Clearing current state");
		this.currentPlan = null;
		this.taskManager.clear();
		this.taskQueue.clear();
	}

	// 生成唯一的任务组ID
	private generateGroupId(): string {
		return `group_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
	}

	// 生成唯一的任务ID
	private generateTaskId(): string {
		this.taskIdCounter += 1;
		return `task_${Date.now()}_${this.taskIdCounter}`;
	}

	// 重新分配任务ID
	private reassignTaskIds(plan: PlanningResult): PlanningResult {
		return {
			...plan,
			taskGroups: plan.taskGroups.map((group) => ({
				...group,
				// 按优先级排序任务（P1最高）
				tasks: this.sortTasksByPriority([...group.tasks]).map((task) => ({
					...task,
					id: this.generateTaskId(),
					// 暂存原始依赖关系
					originalDependencies: [...task.dependencies],
					dependencies: [], // 清空依赖，稍后重新建立
				})),
				id: this.generateGroupId(),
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

			// 如果依赖数也相同，保持原有顺序
			return 0;
		});
	}

	// 重建依赖关系
	private rebuildDependencies(plan: PlanningResult): PlanningResult {
		// 建立原始ID到新ID的映射
		const idMap = new Map<string, string>();
		plan.taskGroups.forEach((group) => {
			group.tasks.forEach((task) => {
				if ("originalDependencies" in task) {
					idMap.set(task.id, task.id);
				}
			});
		});

		// 更新依赖关系，同时保持任务组内的排序
		return {
			...plan,
			taskGroups: plan.taskGroups.map((group) => ({
				...group,
				tasks: this.sortTasksByPriority(
					group.tasks.map((task) => {
						const originalDeps =
							"originalDependencies" in task
								? (task.originalDependencies as string[])
								: [];

						return {
							...task,
							dependencies: originalDeps
								.map((depId) => idMap.get(depId))
								.filter((id): id is string => id !== undefined),
						};
					}),
				),
			})),
		};
	}

	// 添加单个任务的批准和拒绝方法
	private async approveSingleTask(task: Task): Promise<void> {
		console.log(`[PlanningService] Approving single task: ${task.id}`);
		await this.validateTaskApproval(task);
		this.taskManager.updateTaskStatus(task.id, "approved");
	}

	private async rejectSingleTask(task: Task, reason?: string): Promise<void> {
		console.log(`[PlanningService] Rejecting single task: ${task.id}`);

		// 找到所有依赖此任务的任务
		const dependentTasks = this.findDependentTasks(task.id);

		// 更新任务状态
		this.taskManager.updateTaskStatus(task.id, "rejected", { reason });

		// 级联更新依赖任务
		for (const depTask of dependentTasks) {
			await this.rejectSingleTask(
				depTask,
				`Dependency task ${task.id} was rejected`,
			);
		}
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

	// 获取所有已批准未执行的任务
	getApprovedTasks(): Task[] {
		if (!this.currentPlan) return [];

		return this.currentPlan.taskGroups
			.flatMap((group) => group.tasks)
			.filter(
				(task) =>
					task.status === "approved" && !this.taskQueue.isTaskQueued(task.id),
			);
	}

	// 检查任务是否在队列中
	isTaskQueued(taskId: string): boolean {
		return this.taskQueue.isTaskQueued(taskId);
	}
}

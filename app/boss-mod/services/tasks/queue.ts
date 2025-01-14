import { type QueuedTask, type TaskEventMap } from "./types";
import { type Task } from "./types";
import { EventEmitter } from "events";
import { TaskManager } from "./manager";
import { ExecutionAgent } from "../execution/agent";
import { type TaskStatus } from "../../types";
import { storage } from "../storage/indexed-db";

interface QueueEventMap {
	taskAdded: Task;
	taskCompleted: Task;
	taskFailed: { task: Task; error: Error };
	queueEmpty: void;
	queuePaused: void;
	queueResumed: void;
	queueCleared: void;
}

export interface TaskQueueState {
	queue: QueuedTask[];
	status: "idle" | "processing" | "paused";
	currentTask: QueuedTask | null;
	pendingTasks: QueuedTask[];
	approvedTasks: QueuedTask[];
	processingTasks: QueuedTask[];
	completedTasks: QueuedTask[];
	failedTasks: QueuedTask[];
}

export class TaskQueueService extends EventEmitter {
	private queue: QueuedTask[] = [];
	private status: "idle" | "processing" | "paused" = "paused";
	private currentTask: QueuedTask | null = null;
	private pendingTasks: QueuedTask[] = [];
	private approvedTasks: QueuedTask[] = [];
	private processingTasks: QueuedTask[] = [];
	private completedTasks: QueuedTask[] = [];
	private failedTasks: QueuedTask[] = [];
	private readonly STORAGE_KEY = "task-queue";

	constructor(
		private taskManager: TaskManager,
		private executionAgent: ExecutionAgent,
	) {
		super();
		this.loadState().catch(console.error);
		this.setupEventListeners();
		this.status = "paused";
	}

	private setupEventListeners() {
		// 监听 TaskManager 的事件
		this.taskManager.on("taskAdded", (task: Task) => {
			// 当任务被添加到 TaskManager 时，检查是否需要加入队列
			console.log("[TaskQueue] Task queue listener triggered:", task);
			this.enqueueTask(task);
		});

		this.taskManager.on("taskUpdated", (task: Task) => {
			// 当任务状态更新时，更新队列中的任务
			console.log("[TaskQueue] Task update event received:", task);

			const queuedTask = this.queue.find((t) => t.id === task.id);
			console.log("[TaskQueue] Found queued task:", queuedTask);

			if (queuedTask) {
				queuedTask.status = task.status;
				this.updateTaskCollections(queuedTask);
			} else {
				this.enqueueTask(task);
			}

			if (this.status === "idle") {
				console.log("[TaskQueue] Queue is idle, processing new approved task");
				this.processNextTask();
			}
		});

		// 保留原有的监听器
		this.taskManager.on("taskCompleted", (task: Task) => {
			this.handleTaskCompletion(task);
		});

		this.taskManager.on("taskFailed", (data: { task: Task; error: Error }) => {
			this.handleTaskFailure(data.task, data.error);
		});
	}

	// 新增：与 TaskManager 同步队列
	private syncWithTaskManager(): void {
		console.log("[TaskQueue] Syncing with TaskManager");
		// 获取所有已批准的任务
		const executableTasks = this.taskManager.getExecutableTasks();

		// 清空当前队列
		this.queue = [];
		this.pendingTasks = [];
		this.processingTasks = [];
		this.approvedTasks = [];
		this.completedTasks = [];
		this.failedTasks = [];

		// 重新加入任务
		executableTasks.forEach((task) => {
			const queuedTask: QueuedTask = {
				...task,
				status: task.status === "approved" ? "approved" : "pending",
				startTime: undefined,
				endTime: undefined,
				attempts: 0,
			};
			// this.queue.push(queuedTask);
			this.enqueueTask(queuedTask);
			this.approvedTasks.push(queuedTask);
			this.updateTaskCollections(queuedTask);
		});

		this.saveState().catch(console.error);

		// 如果队列是空闲的，尝试处理任务
		if (this.status === "idle") {
			this.processNextTask();
		}
	}

	// 修改 enqueueTask 方法
	enqueueTask(task: Task): void {
		// 检查任务是否已在队列中
		console.log("[TaskQueue] Enqueuing task:", task);
		if (this.isTaskQueued(task.id)) {
			console.log(`[TaskQueue] Task ${task.id} already queued, skipping`);
			return;
		}

		const queuedTask: QueuedTask = {
			...task,
			status: task.status === "approved" ? "approved" : "pending",
			startTime: undefined,
			endTime: undefined,
			attempts: 0,
		};

		console.log("[TaskQueue] Adding task to queue:", queuedTask);

		this.queue.push(queuedTask);
		this.updateTaskCollections(queuedTask);
		this.emit("taskAdded", queuedTask);
	}

	// 修改 loadState 方法
	private async loadState(): Promise<void> {
		const state = await storage.getState<TaskQueueState>(this.STORAGE_KEY);
		if (state) {
			this.restoreState(state);
			console.log("[TaskQueue] State loaded from storage");

			// 加载后立即与 TaskManager 同步
			this.syncWithTaskManager();
		}
	}

	// 修改 processNextTask 方法，添加更多日志和状态检查
	async processNextTask(): Promise<void> {
		console.log("[TaskQueue] processNextTask called", {
			status: this.status,
			approvedTasksCount: this.approvedTasks.length,
			queueLength: this.queue.length,
		});

		if (this.status === "paused" || this.status === "processing") {
			console.log("[TaskQueue] Queue is paused or processing, skipping");
			return;
		}

		// 获取下一个可执行任务
		const nextTask = this.getNextExecutableTask();
		console.log("[TaskQueue] Next executable task:", nextTask?.id);

		if (!nextTask) {
			const pendingCount = this.pendingTasks.length;
			const approvedCount = this.approvedTasks.length;
			console.log("[TaskQueue] No executable tasks found", {
				pendingCount,
				approvedCount,
			});

			// 修改：即使没有找到可执行任务，也要保持 idle 状态以便后续任务可以执行
			this.status = "idle";

			// 如果确实没有任何任务才触发 queueEmpty
			if (pendingCount === 0 && approvedCount === 0) {
				console.log("[TaskQueue] Queue is completely empty");
				this.emit("queueEmpty");
			}
			return;
		}

		try {
			console.log("[TaskQueue] Starting execution of task:", nextTask);

			// 更新任务状态为执行中
			this.status = "processing";
			this.currentTask = nextTask;
			nextTask.status = "processing";
			this.updateTaskCollections(nextTask);
			nextTask.startTime = Date.now();

			// 通知任务管理器状态变更
			this.taskManager.updateTaskStatus(nextTask.id, "processing");

			// 执行任务
			console.log("[TaskQueue] Calling ExecutionAgent.execute");
			const result = await this.executionAgent.execute(nextTask);
			console.log("[TaskQueue] Execution result:", result);

			// 更新任务状态为完成
			nextTask.status = "completed";
			this.updateTaskCollections(nextTask);
			nextTask.endTime = Date.now();
			this.taskManager.updateTaskStatus(nextTask.id, "completed");
			this.emit("taskCompleted", nextTask);

			// 检查是否有依赖于此任务的其他任务可以执行
			this.checkDependentTasks(nextTask.id);
			this.saveState().catch(console.error);
		} catch (error) {
			console.error("[TaskQueue] Task execution failed:", error);
			// 更新任务状态为失败
			nextTask.status = "failed";
			this.updateTaskCollections(nextTask);
			nextTask.endTime = Date.now();
			this.taskManager.updateTaskStatus(nextTask.id, "failed", {
				error: error instanceof Error ? error.message : String(error),
			});
			this.emit("taskFailed", { task: nextTask, error: error as Error });
			this.saveState().catch(console.error);
		} finally {
			this.currentTask = null;
			this.status = "idle";

			// 修改：添加延迟检查，确保状态更新后再处理下一个任务
			setTimeout(() => {
				console.log("[TaskQueue] Checking for next task after delay");
				if (this.status === "idle") {
					this.processNextTask();
				}
			}, 100);
		}
	}

	// 修改 getNextExecutableTask 方法，添加更详细的日志
	private getNextExecutableTask(): QueuedTask | null {
		console.log("[TaskQueue] Getting next executable task", {
			approvedTasksCount: this.approvedTasks.length,
		});

		const executableTask = this.approvedTasks.find((task) => {
			// 检查任务状态
			if (task.status !== "approved") {
				console.log(
					`[TaskQueue] Task ${task.id} status is not approved: ${task.status}`,
				);
				return false;
			}

			// 检查重试次数
			if (task.attempts && task.attempts >= 3) {
				console.log(`[TaskQueue] Task ${task.id} has exceeded retry limit`);
				return false;
			}

			// 检查依赖
			const areDependenciesMet = task.dependencies.every((depId) => {
				const prefixedDepId = depId.startsWith("T-") ? depId : `T-${depId}`;
				const dependencyTask = this.queue.find(
					(t) => t.id === depId || t.id === prefixedDepId,
				);

				if (!dependencyTask) {
					console.log(
						`[TaskQueue] Dependency ${depId} not found for task ${task.id}`,
					);
					return false;
				}

				const isDependencyCompleted = dependencyTask.status === "completed";
				console.log(
					`[TaskQueue] Dependency ${depId} status: ${dependencyTask.status}`,
				);
				return isDependencyCompleted;
			});

			console.log(
				`[TaskQueue] Task ${task.id} dependencies met: ${areDependenciesMet}`,
			);
			return areDependenciesMet;
		});

		console.log("[TaskQueue] Found executable task:", executableTask?.id);
		return executableTask || null;
	}

	// 新增：检查依赖于定任务的其他任务
	private checkDependentTasks(completedTaskId: string): void {
		console.log(`[TaskQueue] Checking tasks dependent on ${completedTaskId}`);

		const dependentTasks = this.approvedTasks.filter(
			(task) =>
				task.status === "pending" &&
				task.dependencies.some((depId) => {
					const prefixedDepId = depId.startsWith("T-") ? depId : `T-${depId}`;
					return depId === completedTaskId || prefixedDepId === completedTaskId;
				}),
		);

		if (dependentTasks.length > 0) {
			console.log(`[TaskQueue] Found ${dependentTasks.length} dependent tasks`);
			// 如果队列当前空闲，启动处理
			if (this.status === "idle") {
				this.processNextTask();
			}
		}
	}

	// 新增：获取任务的所有依赖状态
	public getDependencyStatus(
		taskId: string,
	): Array<{ id: string; status: TaskStatus }> {
		const task = this.approvedTasks.find((t) => t.id === taskId);
		if (!task) return [];

		return task.dependencies.map((depId) => {
			const prefixedDepId = depId.startsWith("T-") ? depId : `T-${depId}`;
			const dependencyTask = this.approvedTasks.find(
				(t) => t.id === depId || t.id === prefixedDepId,
			);

			return {
				id: depId,
				status: dependencyTask?.status || "pending",
			};
		});
	}

	// 处理任务完成
	private handleTaskCompletion(task: Task): void {
		const queuedTask = this.queue.find((t) => t.id === task.id);
		if (queuedTask) {
			queuedTask.status = "completed";
			queuedTask.endTime = Date.now();
			this.updateTaskCollections(queuedTask);
		}
	}

	// 处理任务失败
	private handleTaskFailure(task: Task, error: Error): void {
		const queuedTask = this.queue.find((t) => t.id === task.id);
		if (queuedTask) {
			queuedTask.status = "failed";
			queuedTask.error = error;
			queuedTask.endTime = Date.now();
			this.updateTaskCollections(queuedTask);
		}
	}

	// 暂停队列处理
	pause(): void {
		console.log("[TaskQueue] Pausing queue processing");
		if (this.status !== "paused") {
			this.status = "paused";
			this.saveState();

			this.emit("queuePaused");
		}
	}

	// 恢复队列处理
	resume(): void {
		console.log("[TaskQueue] Resuming queue processing");
		if (this.status === "paused") {
			this.status = "idle";

			this.saveState();
			this.emit("queueResumed");

			this.processNextTask();
		}
	}

	// 获取队列状态
	getStatus() {
		return {
			status: this.status,
			currentTask: this.currentTask ?? null,
			pendingTasks:
				this.queue?.filter((t) => t?.status === "pending")?.length ?? 0,
			processingTasks:
				this.queue?.filter((t) => t?.status === "processing")?.length ?? 0,
			completedTasks:
				this.queue?.filter((t) => t?.status === "completed")?.length ?? 0,
			failedTasks:
				this.queue?.filter((t) => t?.status === "failed")?.length ?? 0,
		};
	}

	// 获取特定任务的状态
	getTaskStatus(taskId: string): TaskStatus | null {
		const task = this.queue.find((t) => t.id === taskId);
		return task?.status || null;
	}

	// 清空队列
	clear(): void {
		this.queue = [];
		this.status = "idle";
		this.currentTask = null;
		this.pendingTasks = [];
		this.processingTasks = [];
		this.completedTasks = [];
		this.failedTasks = [];
		this.saveState().catch(console.error);
		this.emit("queueCleared", undefined);
	}

	// 检查任务是否在队列中
	isTaskQueued(taskId: string): boolean {
		return this.queue.some((task) => task.id === taskId);
	}

	// 添加获取正在运行的任务方法
	getRunningTasks(): QueuedTask[] {
		return this.queue.filter((task) => task.status === "processing");
	}

	restoreState(state: TaskQueueState): void {
		this.queue = state.queue;
		this.status = "paused";
		this.currentTask = state.currentTask;
		this.pendingTasks = state.pendingTasks;
		this.approvedTasks = state.approvedTasks;
		this.processingTasks = state.processingTasks;
		this.completedTasks = state.completedTasks;
		this.failedTasks = state.failedTasks;

		this.saveState().catch(console.error);
		this.emit("queueRestored", undefined);
	}

	private async saveState(): Promise<void> {
		const state: TaskQueueState = {
			queue: this.queue,
			status: this.status,
			currentTask: this.currentTask,
			pendingTasks: this.pendingTasks,
			approvedTasks: this.approvedTasks,
			processingTasks: this.processingTasks,
			completedTasks: this.completedTasks,
			failedTasks: this.failedTasks,
		};

		console.log("[TaskQueue] Saving state:", state);

		await storage.setState(this.STORAGE_KEY, state);
		console.log("[TaskQueue] State saved to storage");
	}

	// 更新任务状态集合
	private updateTaskCollections(task: QueuedTask): void {
		// 先从所有集合中移除该任务
		this.pendingTasks = this.pendingTasks.filter((t) => t.id !== task.id);
		this.processingTasks = this.processingTasks.filter((t) => t.id !== task.id);
		this.completedTasks = this.completedTasks.filter((t) => t.id !== task.id);
		this.failedTasks = this.failedTasks.filter((t) => t.id !== task.id);
		this.approvedTasks = this.approvedTasks.filter((t) => t.id !== task.id);

		// 根据任务状态添加到对应集合
		switch (task.status) {
			case "pending":
				this.pendingTasks.push(task);
				break;
			case "processing":
				this.processingTasks.push(task);
				break;
			case "completed":
				this.completedTasks.push(task);
				break;
			case "failed":
				this.failedTasks.push(task);
				break;
			case "approved":
				this.approvedTasks.push(task);
				break;
		}

		this.saveState().catch(console.error);
	}
}

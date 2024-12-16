import { type QueuedTask, type TaskEventMap } from "./types";
import { type Task } from "./types";
import { EventEmitter } from "events";
import { TaskManager } from "./manager";
import { ExecutionAgent } from "../execution/agent";
import { type TaskStatus } from "../../types";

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
	processingTasks: QueuedTask[];
	completedTasks: QueuedTask[];
	failedTasks: QueuedTask[];
}

export class TaskQueueService extends EventEmitter {
	private queue: QueuedTask[] = [];
	private status: "idle" | "processing" | "paused" = "idle";
	private currentTask: QueuedTask | null = null;
	private pendingTasks: QueuedTask[] = [];
	private processingTasks: QueuedTask[] = [];
	private completedTasks: QueuedTask[] = [];
	private failedTasks: QueuedTask[] = [];

	constructor(
		private taskManager: TaskManager,
		private executionAgent: ExecutionAgent,
	) {
		super();
		this.setupEventListeners();
	}

	private setupEventListeners() {
		this.taskManager.on("taskCompleted", (task: Task) => {
			this.handleTaskCompletion(task);
		});

		this.taskManager.on("taskFailed", (data: { task: Task; error: Error }) => {
			this.handleTaskFailure(data.task, data.error);
		});
	}

	// 添加已批准的��务到队列
	enqueueTask(task: Task): void {
		console.log("[TaskQueue] Enqueueing task:", task);
		const queuedTask: QueuedTask = {
			...task,
			status: "pending",
			startTime: undefined,
			endTime: undefined,
			attempts: 0,
		};

		// 检查依赖关系
		const missingDependencies = task.dependencies.filter((depId: string) => {
			const prefixedDepId = depId.startsWith("T-") ? depId : `T-${depId}`;
			return !this.queue.some((t) => t.id === depId || t.id === prefixedDepId);
		});

		if (missingDependencies.length > 0) {
			const error = new Error(
				`Task ${task.id} has missing dependencies: ${missingDependencies.join(", ")}`,
			);
			console.error("[TaskQueue] Task dependency error:", error);
			throw error;
		}

		this.queue.push(queuedTask);
		this.emit("taskAdded", queuedTask);
		console.log("[TaskQueue] Task added to queue:", queuedTask);

		// 如果队列是空闲的，立即开始处理
		if (this.status === "idle") {
			console.log("[TaskQueue] Queue is idle, starting task processing");
			this.processNextTask();
		} else {
			console.log("[TaskQueue] Queue is busy, task will be processed later");
		}
	}

	// 处理下一个任务
	async processNextTask(): Promise<void> {
		if (this.status === "paused" || this.status === "processing") {
			console.log("[TaskQueue] Queue is paused or processing, skipping");
			return;
		}

		const nextTask = this.queue.find((task) => task.status === "pending");
		if (!nextTask) {
			console.log("[TaskQueue] No pending tasks found");
			this.status = "idle";
			this.emit("queueEmpty");
			return;
		}

		try {
			console.log("[TaskQueue] Starting execution of task:", nextTask);

			// 更新任务状态为执行中
			this.status = "processing";
			this.currentTask = nextTask;
			nextTask.status = "processing";
			nextTask.startTime = Date.now();

			// 通知任务管理器状态变更
			this.taskManager.updateTaskStatus(nextTask.id, "processing");

			// 执行任务
			console.log("[TaskQueue] Calling ExecutionAgent.execute");
			const result = await this.executionAgent.execute(nextTask);
			console.log("[TaskQueue] Execution result:", result);

			// 更新任务状态为完成
			nextTask.status = "completed";
			nextTask.endTime = Date.now();
			this.taskManager.updateTaskStatus(nextTask.id, "completed");
			this.emit("taskCompleted", nextTask);
		} catch (error) {
			console.error("[TaskQueue] Task execution failed:", error);
			// 更新任务状态为失败
			nextTask.status = "failed";
			nextTask.endTime = Date.now();
			this.taskManager.updateTaskStatus(nextTask.id, "failed", {
				error: error instanceof Error ? error.message : String(error),
			});
			this.emit("taskFailed", { task: nextTask, error: error as Error });
		} finally {
			this.currentTask = null;
			this.status = "idle";
			console.log(
				"[TaskQueue] Task processing completed, checking for next task",
			);
			this.processNextTask();
		}
	}

	// 获取下一个可执行的任务
	private getNextExecutableTask(): QueuedTask | null {
		return (
			this.queue.find((task) => {
				if (task.status !== "pending") return false;
				if (task.attempts && task.attempts >= 3) return false;
				return task.dependencies.every((depId: string) =>
					this.taskManager.isTaskCompleted(depId),
				);
			}) || null
		);
	}

	// 处理任务完成
	private handleTaskCompletion(task: Task): void {
		const queuedTask = this.queue.find((t) => t.id === task.id);
		if (queuedTask) {
			queuedTask.status = "completed";
			queuedTask.endTime = Date.now();
		}
	}

	// 处理任务失败
	private handleTaskFailure(task: Task, error: Error): void {
		const queuedTask = this.queue.find((t) => t.id === task.id);
		if (queuedTask) {
			queuedTask.status = "failed";
			queuedTask.error = error;
			queuedTask.endTime = Date.now();
		}
	}

	// 暂停队列处理
	pause(): void {
		console.log("[TaskQueue] Pausing queue processing");
		if (this.status !== "paused") {
			this.status = "paused";
			this.emit("queuePaused");
		}
	}

	// 恢复队列处理
	resume(): void {
		console.log("[TaskQueue] Resuming queue processing");
		if (this.status === "paused") {
			this.status = "idle";
			this.emit("queueResumed");
			this.processNextTask();
		}
	}

	// 获取队列状态
	getStatus() {
		return {
			status: this.status,
			currentTask: this.currentTask,
			pendingTasks: this.queue.filter((t) => t.status === "pending").length,
			processingTasks: this.queue.filter((t) => t.status === "processing")
				.length,
			completedTasks: this.queue.filter((t) => t.status === "completed").length,
			failedTasks: this.queue.filter((t) => t.status === "failed").length,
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
		this.status = state.status;
		this.currentTask = state.currentTask;
		this.pendingTasks = state.pendingTasks;
		this.processingTasks = state.processingTasks;
		this.completedTasks = state.completedTasks;
		this.failedTasks = state.failedTasks;

		this.emit("queueRestored", undefined);
	}
}

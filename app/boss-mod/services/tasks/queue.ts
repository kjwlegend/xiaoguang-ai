import { type QueuedTask, type TaskStatus, type TaskEventMap } from "./types";
import { type Task } from "./types";
import { EventEmitter } from "events";
import { TaskManager } from "./manager";
import { ExecutionAgent } from "../execution/agent";

interface QueueEventMap {
	taskAdded: Task;
	taskCompleted: Task;
	taskFailed: { task: Task; error: Error };
	queueEmpty: void;
	queuePaused: void;
	queueResumed: void;
	queueCleared: void;
}

export class TaskQueueService extends EventEmitter {
	private queue: QueuedTask[] = [];
	private status: "idle" | "processing" | "paused" = "idle";
	private currentTask: QueuedTask | null = null;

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

	// 添加已批准的任务到队列
	enqueueTask(task: Task): void {
		const queuedTask: QueuedTask = {
			...task,
			status: "pending",
			startTime: undefined,
			endTime: undefined,
			attempts: 0,
		};

		// 检查依赖关系
		const missingDependencies = task.dependencies.filter(
			(depId) => !this.queue.some((t) => t.id === depId),
		);

		if (missingDependencies.length > 0) {
			throw new Error(
				`Task ${task.id} has missing dependencies: ${missingDependencies.join(", ")}`,
			);
		}

		this.queue.push(queuedTask);
		this.emit("taskAdded", queuedTask);

		if (this.status === "idle") {
			this.processNextTask();
		}
	}

	// 处理下一个任务
	async processNextTask(): Promise<void> {
		if (this.status === "paused" || this.currentTask) return;

		const nextTask = this.getNextExecutableTask();
		if (!nextTask) {
			this.status = "idle";
			this.emit("queueEmpty", undefined);
			return;
		}

		this.status = "processing";
		this.currentTask = nextTask;
		nextTask.startTime = Date.now();

		try {
			const result = await this.executionAgent.execute(nextTask);
			nextTask.endTime = Date.now();

			if (result.success) {
				this.taskManager.updateTaskStatus(nextTask.id, "completed");
				this.emit("taskCompleted", nextTask);
			} else {
				throw new Error("Task execution failed");
			}
		} catch (error) {
			nextTask.error =
				error instanceof Error ? error : new Error(String(error));
			nextTask.attempts = (nextTask.attempts || 0) + 1;

			this.emit("taskFailed", {
				task: nextTask,
				error: nextTask.error,
			});

			this.taskManager.updateTaskStatus(nextTask.id, "failed", {
				error: nextTask.error,
				attempts: nextTask.attempts,
			});
		} finally {
			this.currentTask = null;
			this.processNextTask();
		}
	}

	// 获取下一个可执行的任务
	private getNextExecutableTask(): QueuedTask | null {
		return (
			this.queue.find((task) => {
				if (task.status !== "pending") return false;
				if (task.attempts && task.attempts >= 3) return false;
				return task.dependencies.every((depId) =>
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
		if (this.status === "processing") {
			this.status = "paused";
			this.emit("queuePaused", undefined);
		}
	}

	// 恢复队列处理
	resume(): void {
		if (this.status === "paused") {
			this.status = "idle";
			this.emit("queueResumed", undefined);
			this.processNextTask();
		}
	}

	// 获取队列状态
	getStatus() {
		return {
			status: this.status,
			currentTask: this.currentTask,
			pendingTasks: this.queue.filter((t) => t.status === "pending").length,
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
}

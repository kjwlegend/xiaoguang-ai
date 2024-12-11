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

		// 检查依赖关系，需要处理带前缀的任务ID
		const missingDependencies = task.dependencies.filter((depId) => {
			// 添加前缀进行检查
			const prefixedDepId = depId.startsWith("T-") ? depId : `T-${depId}`;
			return !this.queue.some((t) => t.id === depId || t.id === prefixedDepId);
		});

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
		if (this.status === "paused" || this.status === "processing") {
			return;
		}

		const nextTask = this.queue.find((task) => task.status === "pending");
		if (!nextTask) {
			this.status = "idle";
			this.emit("queueEmpty");
			return;
		}

		try {
			// 更新任务状态为执行中
			this.status = "processing";
			this.currentTask = nextTask;
			nextTask.status = "processing"; // 设置任务状态为执行中
			nextTask.startTime = Date.now();

			// 通知任务状态变更
			this.emit("taskStatusChanged", {
				taskId: nextTask.id,
				status: "processing",
			});

			// 执行任务
			await this.executionAgent.execute(nextTask);

			// 更新任务状态为完成
			nextTask.status = "completed";
			nextTask.endTime = Date.now();
			this.emit("taskCompleted", nextTask);
		} catch (error) {
			// 更新任务状态为失败
			nextTask.status = "failed";
			nextTask.endTime = Date.now();
			this.emit("taskFailed", { task: nextTask, error: error as Error });
		} finally {
			this.currentTask = null;
			this.status = "idle";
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
		if (this.status !== "paused") {
			this.status = "paused";
			this.emit("queuePaused");
			console.log("[TaskQueue] Queue paused");
		}
	}

	// 恢复队列处理
	resume(): void {
		if (this.status === "paused") {
			this.status = "idle";
			this.emit("queueResumed");
			console.log("[TaskQueue] Queue resumed");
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
}

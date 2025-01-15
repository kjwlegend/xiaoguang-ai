import {
	type Task,
	type TaskEventMap,
	type ITaskQueue,
	type QueueStatus,
	type ExecutionMetadata,
	type TypedEventEmitter,
} from "./types";
import { EventEmitter } from "events";
import { type TaskManager } from "./manager";
import { type ExecutionAgent } from "../execution/execution-agent";
import { storage } from "../storage/indexed-db";

interface QueueState {
	status: QueueStatus;
	executionQueue: string[];
	currentTaskId: string | null;
	executionMetadata: Array<{
		taskId: string;
		metadata: ExecutionMetadata;
	}>;
}

export class TaskQueue
	extends (EventEmitter as new () => TypedEventEmitter<TaskEventMap>)
	implements ITaskQueue
{
	private status: QueueStatus = "idle";
	private executionQueue: string[] = [];
	private currentTaskId: string | null = null;
	private executionMetadata: Map<string, ExecutionMetadata> = new Map();
	private readonly STORAGE_KEY = "task-queue";
	private processingTimeout?: NodeJS.Timeout;

	constructor(
		private taskManager: TaskManager,
		private executionAgent: ExecutionAgent,
	) {
		super();
		this.loadState().catch(console.error);
	}

	enqueue(taskId: string): void {
		// 检查任务是否存在且可执行
		const task = this.taskManager.getTask(taskId);
		if (!task) throw new Error(`Task ${taskId} not found`);
		if (task.status !== "ready") throw new Error(`Task ${taskId} is not ready`);

		// 检查是否已在队列中
		if (this.executionQueue.includes(taskId)) {
			return;
		}

		// 添加到队列
		this.executionQueue.push(taskId);
		this.saveState().catch(console.error);

		// 如果队列空闲，开始处理
		if (this.status === "idle") {
			this.processNextTask();
		}
	}

	start(): void {
		if (this.status === "paused") {
			this.status = "idle";
			this.emit("queue:resumed", undefined);
			this.processNextTask();
		}
	}

	pause(): void {
		this.status = "paused";
		this.emit("queue:paused", undefined);

		if (this.processingTimeout) {
			clearTimeout(this.processingTimeout);
			this.processingTimeout = undefined;
		}
	}

	resume(): void {
		this.start();
	}

	retry(taskId: string): void {
		const metadata = this.executionMetadata.get(taskId);
		if (!metadata || metadata.retryCount >= 3) {
			throw new Error(`Cannot retry task ${taskId}`);
		}

		// 更新重试计数
		metadata.retryCount++;
		this.executionMetadata.set(taskId, metadata);

		// 重新加入队列
		this.enqueue(taskId);
	}

	clear(): void {
		this.executionQueue = [];
		this.currentTaskId = null;
		this.executionMetadata.clear();
		this.status = "idle";
		this.saveState().catch(console.error);
	}

	getStatus(): {
		status: QueueStatus;
		currentTaskId: string | null;
		queueLength: number;
	} {
		return {
			status: this.status,
			currentTaskId: this.currentTaskId,
			queueLength: this.executionQueue.length,
		};
	}

	private async processNextTask(): Promise<void> {
		if (this.status === "paused" || this.status === "processing") {
			return;
		}

		const taskId = this.executionQueue[0];
		if (!taskId) {
			this.status = "idle";
			return;
		}

		try {
			this.status = "processing";
			this.currentTaskId = taskId;

			// 获取任务
			const task = this.taskManager.getTask(taskId);
			if (!task) throw new Error(`Task ${taskId} not found`);

			// 更新执行元数据
			const metadata: ExecutionMetadata = {
				startTime: Date.now(),
				attempts: (this.executionMetadata.get(taskId)?.attempts || 0) + 1,
				retryCount: this.executionMetadata.get(taskId)?.retryCount || 0,
			};
			this.executionMetadata.set(taskId, metadata);

			// 发出开始执行事件
			this.emit("execution:started", { taskId, metadata });

			// 更新任务状态为执行中
			this.taskManager.updateTaskStatus(taskId, "executing");

			// 执行任务
			await this.executionAgent.execute(task);

			// 更新执行元数据
			metadata.endTime = Date.now();
			this.executionMetadata.set(taskId, metadata);

			// 发出完成事件
			this.emit("execution:completed", { taskId, metadata });

			// 更新任务状态为完成
			this.taskManager.updateTaskStatus(taskId, "completed");
		} catch (error) {
			// 处理执行错误
			const metadata = this.executionMetadata.get(taskId);
			if (metadata) {
				metadata.lastError =
					error instanceof Error ? error.message : String(error);
				metadata.endTime = Date.now();
				this.executionMetadata.set(taskId, metadata);
			}

			this.emit("execution:failed", {
				taskId,
				error: error instanceof Error ? error : new Error(String(error)),
				metadata: metadata || {
					attempts: 1,
					retryCount: 0,
				},
			});

			// 更新任务状态为失败
			this.taskManager.updateTaskStatus(taskId, "failed", {
				error: error instanceof Error ? error.message : String(error),
			});
		} finally {
			// 从队列中移除当前任务
			this.executionQueue.shift();
			this.currentTaskId = null;
			this.status = "idle";
			this.saveState().catch(console.error);

			// 延迟处理下一个任务
			this.processingTimeout = setTimeout(() => {
				this.processNextTask();
			}, 100);
		}
	}

	private async saveState(): Promise<void> {
		const state: QueueState = {
			status: this.status,
			executionQueue: this.executionQueue,
			currentTaskId: this.currentTaskId,
			executionMetadata: Array.from(this.executionMetadata.entries()).map(
				([taskId, metadata]) => ({
					taskId,
					metadata,
				}),
			),
		};

		await storage.setState(this.STORAGE_KEY, state);
	}

	private async loadState(): Promise<void> {
		const state = await storage.getState<QueueState>(this.STORAGE_KEY);
		if (!state) return;

		this.status = state.status;
		this.executionQueue = state.executionQueue;
		this.currentTaskId = state.currentTaskId;

		this.executionMetadata.clear();
		state.executionMetadata.forEach(({ taskId, metadata }) => {
			this.executionMetadata.set(taskId, metadata);
		});

		// 如果有未完成的任务，恢复处理
		if (this.status !== "paused" && this.executionQueue.length > 0) {
			this.processNextTask();
		}
	}
}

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
import { BaseService } from "../base-service";
import { ServiceManager } from "../service-manager";

interface QueueState {
	status: QueueStatus;
	executionQueue: string[];
	currentTaskId: string | null;
	executionMetadata: Array<{
		taskId: string;
		metadata: ExecutionMetadata;
	}>;
}

export class TaskQueue extends BaseService implements ITaskQueue {
	private status: QueueStatus = "paused";
	private executionQueue: string[] = [];
	private currentTaskId: string | null = null;
	private executionMetadata: Map<string, ExecutionMetadata> = new Map();
	private readonly STORAGE_KEY = "task-queue";
	private processingTimeout?: NodeJS.Timeout;
	private _isSaving = false;
	private subscribers: Set<(status: QueueStatus) => void> = new Set();
	constructor(
		serviceManager: ServiceManager,
		private taskManager: TaskManager,
		private executionAgent: ExecutionAgent,
	) {
		super(serviceManager);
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

	subscribe(callback: (status: QueueStatus) => void): () => void {
		this.subscribers.add(callback);
		return () => this.subscribers.delete(callback);
	}

	unsubscribe(callback: (status: QueueStatus) => void): void {
		this.subscribers.delete(callback);
	}

	private emitStatus(): void {
		this.subscribers.forEach((callback) => callback(this.status));
	}

	setStatus(status: QueueStatus): void {
		if (this.status === status) return;

		this.status = status;
		this.emit(`queue:${status}`, undefined);
		this.emitStatus();
		this.saveState().catch(console.error);
	}

	start(): void {
		this.setStatus("idle");
		this.processNextTask();
	}

	pause(): void {
		this.setStatus("paused");
		if (this.processingTimeout) {
			clearTimeout(this.processingTimeout);
			this.processingTimeout = undefined;
		}
		this.saveState().catch(console.error);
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
		this.setStatus("paused");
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
		console.log("[TaskQueue] status", this.status);
		if (this.status === "paused" || this.status === "processing") {
			console.log(
				"[TaskQueue] Skipping processNextTask - queue is",
				this.status,
			);
			return;
		}

		const taskId = this.executionQueue[0];

		if (!taskId) {
			console.log("[TaskQueue] No task to process, setting status to idle");
			this.setStatus("idle");
			await this.saveState();
			return;
		}

		// 设置处理状态，防止重复执行
		this.setStatus("processing");
		this.currentTaskId = taskId;
		await this.saveState();

		try {
			if (!taskId) {
				throw new Error("Invalid taskId: taskId is required");
			}

			const task = this.taskManager.getTask(taskId);
			if (!task) {
				throw new Error(`Task ${taskId} not found before execution`);
			}

			const metadata: ExecutionMetadata = {
				startTime: Date.now(),
				attempts: (this.executionMetadata.get(taskId)?.attempts || 0) + 1,
				retryCount: this.executionMetadata.get(taskId)?.retryCount || 0,
			};

			this.executionMetadata.set(taskId, metadata);
			this.emit("execution:started", { taskId, metadata });

			await this.taskManager.updateTaskStatus(taskId, "executing", metadata);
			await this.executionAgent.execute(task);

			const taskAfterExecution = this.taskManager.getTask(taskId);
			if (!taskAfterExecution) {
				throw new Error(`Task ${taskId} disappeared during execution`);
			}

			// 更新元数据
			metadata.endTime = Date.now();
			this.executionMetadata.set(taskId, metadata);

			this.emit("execution:completed", { taskId, metadata });

			await this.taskManager.updateTaskStatus(taskId, "completed", metadata);
		} catch (error) {
			console.error("[TaskQueue] Task processing failed:", {
				taskId,
				currentTaskId: this.currentTaskId,
				queueStatus: this.status,
				task: this.taskManager.getTask(taskId),
				error: error instanceof Error ? error.message : String(error),
			});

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
			// 更新失败状态
			if (this.taskManager.getTask(taskId)) {
				await this.taskManager.updateTaskStatus(taskId, "failed", {
					error: error instanceof Error ? error.message : String(error),
				});
			} else {
				console.error(
					"[TaskQueue] Cannot update status of missing task:",
					taskId,
				);
			}
			this.setStatus("paused");
		} finally {
			// 确保只移除当前正在处理的任务
			if (this.executionQueue[0] === taskId) {
				const removedTaskId = this.executionQueue.shift();
				console.log("[TaskQueue] Removing task from queue:", {
					expectedTaskId: taskId,
					removedTaskId,
					remainingQueue: [...this.executionQueue],
				});
			} else {
				console.warn("[TaskQueue] Queue head mismatch:", {
					expectedTaskId: taskId,
					actualTaskId: this.executionQueue[0],
				});
			}

			if (this.status === ("processing" as QueueStatus)) {
				this.setStatus("idle");
			}

			this.currentTaskId = null;
			await this.saveState();

			// 使用更安全的方式处理下一个任务
			if (this.executionQueue.length > 0) {
				console.log("[TaskQueue] Scheduling next task processing");
				if (typeof window !== "undefined") {
					requestAnimationFrame(() => {
						if (this.status === "idle") {
							this.processNextTask();
						}
					});
				} else {
					setImmediate(() => {
						if (this.status === "idle") {
							this.processNextTask();
						}
					});
				}
			}
		}
	}

	private async saveState(): Promise<void> {
		// 防止在保存状态时触发新的状态保存
		if (this._isSaving) return;
		this._isSaving = true;

		try {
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
		} finally {
			this._isSaving = false;
		}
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

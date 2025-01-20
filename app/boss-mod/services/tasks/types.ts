import { EventEmitter } from "events";
import { BaseMetaData } from "@/app/boss-mod/types";
// 基础任务状态
export type TaskStatus =
	| "created" // 等待批准或者拒绝
	| "approved" // 被批准
	| "rejected" // 被拒绝
	| "pending" // 批准但等待依赖
	| "ready" // 批准且依赖满足，可执行
	| "executing" // 执行中
	| "paused" // 暂停
	| "completed" // 执行完成
	| "failed"; // 执行失败

export type TaskType = "task" | "task_group";
export type TaskPriority = 1 | 2 | 3 | 4 | 5;

type Dependencies = string[];
// 任务元数据
export interface BaseTask {
	id: string;
	title: string;
	description: string;
	type: TaskType;
	status: TaskStatus;
	dependencies: Dependencies;
	metadata?: TaskMetadata;
}

// 基础任务接口
export interface Task extends BaseTask {
	children?: Task[];
	groupId?: string;
}
// 统一的任务节点类型
export interface TaskNode extends Task {
	content: string;
	timestamp: string;
	children?: TaskNode[];
}

// 任务元数据
export interface TaskMetadata extends BaseMetaData {
	attempts: number;
	lastError?: string;
	parentId?: string;
	timestamp?: string;
	executionTime?: number;
}
// 执行相关的元数据
export interface ExecutionMetadata {
	startTime?: number;
	endTime?: number;
	attempts: number;
	lastError?: string;
	retryCount: number;
}

// 队列状态
export type QueueStatus = "idle" | "processing" | "paused";

// 事件映射
// TaskManager 接口
export interface ITaskManager {
	addTask(task: Task): void;
	updateTask(taskId: string, updates: Partial<Task>): void;
	updateTaskStatus(taskId: string, status: TaskStatus, metadata?: any): void;
	getTask(taskId: string): Task | null;
	getAllTasks(): Task[];
	getReadyTasks(): Task[];
	isTaskReady(taskId: string): boolean;
	clear(): void;
}

// TaskQueue 接口
export interface ITaskQueue {
	enqueue(taskId: string): void;
	start(): void;
	pause(): void;
	resume(): void;
	retry(taskId: string): void;
	clear(): void;
	getStatus(): {
		status: QueueStatus;
		currentTaskId: string | null;
		queueLength: number;
	};
}

export interface TaskEventMap {
	"task:created": Task;
	"task:updated": Task;
	"task:deleted": string;
	"task:ready": Task;
	"queue:started": void;
	"queue:paused": void;
	"queue:resumed": void;
	"execution:started": { taskId: string; metadata: ExecutionMetadata };
	"execution:completed": { taskId: string; metadata: ExecutionMetadata };
	"execution:failed": {
		taskId: string;
		error: Error;
		metadata: ExecutionMetadata;
	};
}

// 扩展 EventEmitter 类型
export interface TypedEventEmitter<T> extends EventEmitter {
	on<K extends keyof T>(
		eventName: K | string | symbol,
		listener: (arg: T[K]) => void,
	): this;
	emit<K extends keyof T>(eventName: K | string | symbol, arg: T[K]): boolean;
}

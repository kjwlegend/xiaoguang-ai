import { EventEmitter } from "events";

// 基础任务状态
export type TaskStatus =
	| "created" // 初始状态
	| "pending" // 等待依赖
	| "ready" // 依赖满足，可执行
	| "executing" // 执行中
	| "paused" // 暂停
	| "completed" // 执行完成
	| "failed" // 执行失败
	| "rejected"; // 被拒绝

export type TaskType = "task" | "task_group";
export type TaskPriority = 1 | 2 | 3 | 4 | 5;

// 任务元数据
export interface TaskMetadata {
	createdAt: number;
	updatedAt: number;
	attempts: number;
	lastError?: string;
	parentId?: string;
	executionTime?: number;
}

// 基础任务接口
export interface Task {
	id: string;
	title: string;
	description: string;
	status: TaskStatus;
	dependencies: string[];
	metadata: TaskMetadata;
	groupId?: string;
	type?: "task" | "task_group";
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

// 扩展 EventEmitter 类型
export interface TypedEventEmitter<T> extends EventEmitter {
	on<K extends keyof T>(event: K, listener: (arg: T[K]) => void): this;
	emit<K extends keyof T>(event: K, arg: T[K]): boolean;
}

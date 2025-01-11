import type { BaseTask, TaskStatus } from "../../types";
import { Task } from "./types";
export interface TaskQueue {
	// 队列操作
	enqueueTask(task: Task): void;
	dequeue(): BaseTask | undefined;
	peek(): BaseTask | undefined;

	// 状态管理
	getQueueStatus(): "idle" | "processing" | "paused";
	pause(): void;
	resume(): void;

	// 任务管理
	removeTask(taskId: string): void;
	getTaskPosition(taskId: string): number;
	getPendingTasks(): BaseTask[];

	// 优先级管理
	reorderByPriority(): void;
	moveToPriority(taskId: string, position: number): void;

	// 查询
	size(): number;
	isEmpty(): boolean;
	contains(taskId: string): boolean;
}

export interface QueueConfig {
	maxSize?: number;
	priorityLevels?: number;
	concurrency?: number;
}

export interface QueueEvents {
	"queue:taskAdded": (task: BaseTask) => void;
	"queue:taskRemoved": (taskId: string) => void;
	"queue:statusChanged": (status: "idle" | "processing" | "paused") => void;
	"queue:reordered": () => void;
}

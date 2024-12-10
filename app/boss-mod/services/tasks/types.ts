import { TaskMemory } from "../memory/types";

export type TaskStatus =
	| "pending"
	| "in_progress"
	| "completed"
	| "blocked"
	| "failed"
	| "rejected"
	| "approved";

export interface Task {
	id: string;
	groupId?: string;
	title: string;
	description: string;
	status: TaskStatus;
	priority: number;
	dependencies: string[];
	metadata?: {
		type?: string;
		domain?: string;
		estimatedTime?: string;
		[key: string]: any;
	};
}

export interface QueuedTask extends Task {
	startTime?: number;
	endTime?: number;
	attempts?: number;
	error?: Error;
}

export interface TaskQueue {
	tasks: QueuedTask[];
	status: "idle" | "processing" | "paused";
	currentTaskId?: string;
}

export interface TaskEventMap {
	taskAdded: Task;
	taskUpdated: Task;
	taskCompleted: Task;
	taskFailed: { task: Task; error: Error };
	memoryAdded: { taskId: string; memory: TaskMemory };
	cleared: void;
}

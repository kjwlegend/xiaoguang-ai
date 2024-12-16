import type { BaseTask } from "../../types";
import type { TaskStatus } from "../../types";

export interface Task extends BaseTask {
	groupId: string;
	subTasks?: Task[];
}

export interface QueuedTask extends Task {
	status: TaskStatus;
	startTime?: number;
	endTime?: number;
	attempts: number;
	error?: Error;
}

export interface TaskEventMap {
	taskAdded: Task;
	taskUpdated: Task;
	taskCompleted: Task;
	taskFailed: { task: Task; error: Error };
	memoryAdded: { taskId: string; memory: any };
	cleared: void;
	initialized: void;
	tasksRestored: void;
}

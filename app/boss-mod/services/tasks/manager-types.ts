import type { BaseTask } from "./types";
import { TaskStatus, TaskPriority } from "./types";

export interface TaskManager {
	// 任务管理
	addTask(task: BaseTask): void;
	getTask(id: string): BaseTask | null;
	updateTask(id: string, updates: Partial<BaseTask>): void;
	removeTask(id: string): void;

	// 状态管理
	updateTaskStatus(id: string, status: TaskStatus, metadata?: any): void;
	updateTaskPriority(id: string, priority: TaskPriority): void;

	// 依赖管理
	addDependency(taskId: string, dependencyId: string): void;
	removeDependency(taskId: string, dependencyId: string): void;
	getDependencies(taskId: string): string[];
	getDependents(taskId: string): string[];

	// 查询
	getAllTasks(): BaseTask[];
	getTasksByStatus(status: TaskStatus): BaseTask[];
	getExecutableTasks(): BaseTask[];
}

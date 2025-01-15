import type { PlanningTask } from "../types";
import type { TaskStatus } from "../../tasks/types";

export function isTaskReady(
	task: PlanningTask,
	getTaskStatus: (id: string) => TaskStatus,
): boolean {
	if (!task.dependencies.length) {
		return true;
	}

	return task.dependencies.every((depId) => {
		const status = getTaskStatus(depId);
		return status === "completed" || status === "approved";
	});
}

export function getTasksWithStatus(
	tasks: PlanningTask[],
	status: TaskStatus,
): PlanningTask[] {
	return tasks.filter((task) => task.status === status);
}

export function findDependentTasks(
	taskId: string,
	tasks: PlanningTask[],
): PlanningTask[] {
	return tasks.filter((task) => task.dependencies.includes(taskId));
}

export function calculateTaskCompletion(tasks: PlanningTask[]): number {
	const completedTasks = tasks.filter(
		(task) => task.status === "completed" || task.status === "approved",
	);
	return tasks.length ? completedTasks.length / tasks.length : 0;
}

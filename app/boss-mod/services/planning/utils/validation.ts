import type { PlanningTask, PlanningContext } from "../types";
import { TaskValidationError } from "../errors";
import { PlanningResult } from "@/app/boss-mod/types";

export function validatePlanningContext(context: PlanningContext): void {
	if (!context.goal) {
		throw new Error("Planning context must include a goal");
	}
	if (!context.model) {
		throw new Error("Planning context must include a model");
	}
}

export function validateTask(task: PlanningTask): void {
	if (!task.id) {
		throw new TaskValidationError("Task must have an ID", "unknown");
	}
	if (!task.title) {
		throw new TaskValidationError("Task must have a title", task.id);
	}
	if (!task.description) {
		throw new TaskValidationError("Task must have a description", task.id);
	}
	if (!task.type) {
		throw new TaskValidationError("Task must have a type", task.id);
	}
	if (!task.status) {
		throw new TaskValidationError("Task must have a status", task.id);
	}
	if (!Array.isArray(task.dependencies)) {
		throw new TaskValidationError(
			"Task dependencies must be an array",
			task.id,
		);
	}
	if (!task.groupId) {
		throw new TaskValidationError("Task must have a group ID", task.id);
	}
}

export function validatePlanningResult(plan: PlanningResult): void {
	if (!plan.taskGroups || !Array.isArray(plan.taskGroups)) {
		throw new Error("Plan must have task groups array");
	}

	plan.taskGroups.forEach((group) => {
		if (!group.id) {
			throw new Error("Task group must have an ID");
		}
		if (!Array.isArray(group.tasks)) {
			throw new Error(`Task group ${group.id} must have tasks array`);
		}
		group.tasks.forEach((task) => validateTask(task));
	});
}

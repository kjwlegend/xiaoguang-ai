import { type PlanningResult } from "./types";

interface ValidationResult {
	isValid: boolean;
	errors: ValidationError[];
}

interface ValidationError {
	type: "error" | "warning";
	message: string;
	path?: string;
}

export class PlanValidationError extends Error {
	constructor(public errors: ValidationError[]) {
		super("Plan validation failed");
		this.name = "PlanValidationError";
	}
}

export async function validatePlan(
	plan: PlanningResult,
): Promise<ValidationResult> {
	const errors: ValidationError[] = [];

	// 1. 验证基本结构
	if (!plan.taskGroups || plan.taskGroups.length === 0) {
		errors.push({
			type: "error",
			message: "Plan must contain at least one task group",
		});
	}

	// 2. 验证任务组
	plan.taskGroups.forEach((group, groupIndex) => {
		if (!group.id) {
			errors.push({
				type: "error",
				message: "Task group must have an id",
				path: `taskGroups[${groupIndex}].id`,
			});
		}

		if (!group.tasks || group.tasks.length === 0) {
			errors.push({
				type: "error",
				message: "Task group must contain at least one task",
				path: `taskGroups[${groupIndex}].tasks`,
			});
		}

		// 3. 验证任务
		group.tasks?.forEach((task, taskIndex) => {
			if (!task.id) {
				errors.push({
					type: "error",
					message: "Task must have an id",
					path: `taskGroups[${groupIndex}].tasks[${taskIndex}].id`,
				});
			}

			if (!task.title) {
				errors.push({
					type: "error",
					message: "Task must have a title",
					path: `taskGroups[${groupIndex}].tasks[${taskIndex}].title`,
				});
			}

			// 验证依赖关系
			task.dependencies?.forEach((depId) => {
				if (!isTaskExists(plan, depId)) {
					errors.push({
						type: "error",
						message: `Dependency task ${depId} does not exist`,
						path: `taskGroups[${groupIndex}].tasks[${taskIndex}].dependencies`,
					});
				}
			});
		});
	});

	// 4. 验证循环依赖
	const circularDeps = findCircularDependencies(plan);
	if (circularDeps.length > 0) {
		errors.push({
			type: "error",
			message: `Circular dependencies detected: ${circularDeps.join(" -> ")}`,
		});
	}

	return {
		isValid: errors.length === 0,
		errors,
	};
}

function isTaskExists(plan: PlanningResult, taskId: string): boolean {
	return plan.taskGroups.some((group) =>
		group.tasks.some((task) => task.id === taskId),
	);
}

function findCircularDependencies(plan: PlanningResult): string[] {
	const graph = new Map<string, string[]>();

	// 构建依赖图
	plan.taskGroups.forEach((group) => {
		group.tasks.forEach((task) => {
			graph.set(task.id, task.dependencies || []);
		});
	});

	// 检测循环依赖
	const visited = new Set<string>();
	const path = new Set<string>();
	const cycle: string[] = [];

	function dfs(taskId: string, cycleStartId?: string): boolean {
		if (path.has(taskId)) {
			if (!cycleStartId) {
				cycle.push(taskId);
			}
			return true;
		}
		if (visited.has(taskId)) {
			return false;
		}

		visited.add(taskId);
		path.add(taskId);

		const dependencies = graph.get(taskId) || [];
		for (const depId of dependencies) {
			if (dfs(depId, cycle[0] || taskId)) {
				if (cycle[0] !== cycleStartId) {
					cycle.push(taskId);
					return true;
				}
				return false;
			}
		}

		path.delete(taskId);
		return false;
	}

	for (const taskId of graph.keys()) {
		if (!visited.has(taskId) && dfs(taskId)) {
			return cycle.reverse();
		}
	}

	return [];
}

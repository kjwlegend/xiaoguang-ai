import type { ThoughtNode } from "@/app/boss-mod/types";
import type {
	PlanningResult,
	PlanningTask,
} from "@/app/boss-mod/services/planning/types";

export function convertThoughtsToPlan(thoughts: ThoughtNode[]): PlanningResult {
	// 将思维节点转换为计划结构
	const taskGroups = thoughts
		.filter((thought) => thought.type === "task_group")
		.map((group) => ({
			id: group.id,
			title: group.content,
			tasks:
				group.children
					?.filter((child) => child.type === "task")
					.map(
						(task) =>
							({
								id: task.id,
								groupId: group.id,
								title: task.content,
								description: task.content,
								type: "task",
								status: task.status || "pending",
								dependencies: task.dependencies || [],
							}) as PlanningTask,
					) || [],
		}));

	return {
		taskGroups,
		taskSummary: thoughts[0]?.content || "Task Summary",
	};
}

export function convertPlanToThoughts(plan: PlanningResult): ThoughtNode[] {
	// 将计划结构转换为思维节点
	return plan.taskGroups.map((group) => ({
		id: group.id,
		type: "task_group" as const,
		title: group.title,
		description: group.title,
		content: group.title,
		timestamp: new Date().toISOString(),
		status: "pending",
		dependencies: [],
		children: group.tasks.map((task) => ({
			id: task.id,
			type: "task" as const,
			title: task.title,
			description: task.description,
			content: task.description,
			timestamp: new Date().toISOString(),
			status: task.status || "pending",
			dependencies: task.dependencies,
		})),
	}));
}

export interface PlanningContext {
	goal: string;
	model: string;
	constraints?: {
		maxTasks?: number;
		priority?: number;
	};
}

export interface TaskGroup {
	id: string;
	title: string;
	description: string;
	status: TaskStatus;
	priority: number;
	tasks: Task[];
}

export interface Task {
	id: string;
	groupId: string;
	title: string;
	description: string;
	status: TaskStatus;
	priority: number;
	dependencies: string[];
}

export type TaskStatus =
	| "pending"
	| "in_progress"
	| "completed"
	| "blocked"
	| "failed"
	| "rejected"
	| "approved";

export interface TaskDependency {
	source: string; // taskId
	target: string; // taskId
	type: "blocking" | "optional" | "parallel";
}

export interface PlanningResult {
	taskGroups: TaskGroup[];
	analysis: {
		complexity: number;
		dependencies: TaskDependency[];
	};
	metadata: {
		modelUsed: string;
		timestamp: string;
		planningDuration: number;
	};
}

export interface PlanningPrompt {
	goal: string;
	context?: string;
	constraints?: string[];
	examples?: string[];
}

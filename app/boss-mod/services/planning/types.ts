import type { PlanningResult, PlanningTask } from "../../types";

export interface PlanningOptions {
	goal: string;
	model: string;
	constraints?: {
		maxTasks?: number;
		priority?: number;
	};
}

export interface PlanningService {
	createPlan: (options: PlanningOptions) => Promise<PlanningResult>;
	approveTask: (taskId: string) => Promise<void>;
	rejectTask: (taskId: string) => Promise<void>;
	restorePlan: (plan: PlanningResult) => void;
	clear: () => void;
}

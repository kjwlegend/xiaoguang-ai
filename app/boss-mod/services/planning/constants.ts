export const EVENTS = {
	PROJECT: {
		CREATED: "project:created",
		PLAN_CREATED: "project:planCreated",
		PLAN_UPDATED: "project:planUpdated",
	},
	PLAN: {
		STARTED: "plan:started",
		COMPLETED: "plan:completed",
		FAILED: "plan:failed",
		STATE_UPDATED: "plan:stateUpdated",
	},
	TASK: {
		STATUS_UPDATED: "task:statusUpdated",
		APPROVED: "task:approved",
		REJECTED: "task:rejected",
	},
} as const;

export const STORAGE_KEYS = {
	PLANNING_STATE: "planning-state",
	CURRENT_PLAN: "current-plan",
	TASK_COUNTER: "task-counter",
} as const;

export const MAX_RETRIES = 3;
export const TASK_EXECUTION_TIMEOUT = 5 * 60 * 1000; // 5 minutes

export const PLANNING_STATUS = {
	IDLE: "idle",
	PLANNING: "planning",
	EXECUTING: "executing",
	PAUSED: "paused",
	COMPLETED: "completed",
	FAILED: "failed",
} as const;

export class PlanningError extends Error {
	constructor(
		message: string,
		public cause?: Error,
	) {
		super(message);
		this.name = "PlanningError";
	}
}

export class TaskValidationError extends PlanningError {
	constructor(
		message: string,
		public taskId: string,
	) {
		super(`Task validation failed for ${taskId}: ${message}`);
		this.name = "TaskValidationError";
	}
}

export class TaskExecutionError extends PlanningError {
	constructor(
		message: string,
		public taskId: string,
		public cause?: Error,
	) {
		super(`Task execution failed for ${taskId}: ${message}`, cause);
		this.name = "TaskExecutionError";
	}
}

export class PlanGenerationError extends PlanningError {
	constructor(
		message: string,
		public cause?: Error,
	) {
		super(`Plan generation failed: ${message}`, cause);
		this.name = "PlanGenerationError";
	}
}

export class StateError extends PlanningError {
	constructor(
		message: string,
		public cause?: Error,
	) {
		super(`State error: ${message}`, cause);
		this.name = "StateError";
	}
}

export class PlanningError extends Error {
	constructor(
		message: string,
		public cause?: Error,
	) {
		super(message);
		this.name = "PlanningError";
	}
}

export class PlanValidationError extends Error {
	constructor(
		message: string,
		public errors: any[],
	) {
		super(message);
		this.name = "PlanValidationError";
	}
}

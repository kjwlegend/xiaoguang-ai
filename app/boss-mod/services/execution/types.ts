import { type TaskMemory } from "../memory/types";
import { type Task } from "../tasks/types";
import { type Tool, type ToolResult } from "../tools/types";

export type ExecutionStatus =
	| "pending"
	| "running"
	| "paused"
	| "completed"
	| "failed";
export type StepType = "analysis" | "action" | "reflection";

export interface ExecutionState {
	status: ExecutionStatus;
	step: number;
	results: any[];
	error?: Error;
	startTime?: number;
}

export interface ExecutionContext {
	task: Task;
	goal: string;
	memory: TaskMemory[];
	tools: Record<string, Tool>;
	state: ExecutionState;
}

export interface ExecutionStep {
	id: string;
	type: StepType;
	action: string;
	input: any;
	output: any;
	tools?: string[];
	status: "pending" | "running" | "completed" | "failed";
	startTime?: number;
	endTime?: number;
	attempts?: number;
	expectedOutcome?: string;
	_toolsMap?: Record<string, Tool>;
}

export interface ExecutionResult {
	success: boolean;
	output: any;
	steps: ExecutionStep[];
	metrics: {
		duration: number;
		toolsUsed: string[];
		memoryAccessed: number;
	};
}

export interface ExecutionStrategy {
	analyze(context: ExecutionContext): Promise<{
		plan: ExecutionStep[];
		requiredTools: string[];
		estimatedSteps: number;
	}>;

	perform(
		step: ExecutionStep,
		context: ExecutionContext,
	): Promise<{
		success: boolean;
		output: any;
		nextStep?: ExecutionStep;
	}>;

	reflect(
		result: any,
		context: ExecutionContext,
	): Promise<{
		success: boolean;
		improvements?: string[];
		memory?: Partial<TaskMemory>;
	}>;
}

export interface ToolExecutor {
	getAvailableTools(): Promise<Record<string, Tool>>;
	selectTool(context: ExecutionContext, requirement: string): Promise<Tool>;
	executeTool(
		tool: Tool,
		params: any,
	): Promise<{
		success: boolean;
		result: any;
		error?: Error;
	}>;
}

// 事件类型
export type ExecutionEvent =
	| "stepStart"
	| "stepComplete"
	| "error"
	| "pause"
	| "resume"
	| "complete";

export interface ExecutionEventMap {
	stepStart: { step: ExecutionStep };
	stepComplete: { step: ExecutionStep; result: any };
	error: { error: Error; step?: ExecutionStep };
	pause: { reason?: string };
	resume: void;
	complete: { result: ExecutionResult };
}

export type CacheConfig = {
	[key: string]: number;
};

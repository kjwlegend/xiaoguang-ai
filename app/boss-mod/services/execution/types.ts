import type { TaskMemory, TaskStatus } from "../../types";
import { BaseTask } from "../../types";
import type { Tool } from "../tools/types";
import { ActionStep } from "../../types";
import { Task } from "../tasks/types";
export interface ExecutionContext {
	goal: string;
	task: ExecutionTask;
	projectId: string;
	taskSummary: string;
	taskGroup?: {
		id: string;
		completedTasks: string[];
		sharedState: Record<string, any>;
	};
	tools: Record<string, Tool>;
	state: {
		status: TaskStatus;
		startTime?: number;
		step: number;
		results: any[];
		error?: Error;
	};
	memory: TaskMemory[];
	taskAnalysisHistory?: TaskAnalysisHistory;
}

export interface TaskAnalysisHistory {
	goal: string;
	steps: {
		id: string;
		type: string;
		content: string;
		tools?: string[];
	}[];
}

export interface ExecutionResult {
	success: boolean;
	output: any[];
	steps: ActionStep[];
	metrics: {
		duration: number;
		toolsUsed: string[];
		memoryAccessed: number;
	};
}

// 在已有类型定义后添加
export type StepType = "analysis" | "action" | "reflection";
// 执行相关
export interface ExecutionTask extends BaseTask {
	executionContext?: {
		startTime?: number;
		endTime?: number;
		attempts: number;
		toolsUsed: string[];
		memoryAccessed: string[];
	};
}

export interface ToolExecutor {
	initialize(): Promise<void>;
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

export type ExecutionEvent =
	| "step:started"
	| "step:completed"
	| "step:failed"
	| "execution:completed"
	| "execution:failed"
	| "pause"
	| "resume"
	| "initialized"
	| "error";

export interface ExecutionEventMap {
	"step:started": { task: Task; step: ActionStep };
	"step:completed": { task: Task; step: ActionStep; result: any };
	"step:failed": { task: Task; step: ActionStep; error: Error };
	"execution:completed": ExecutionTask;
	"execution:failed": { task: ExecutionTask; error: Error };
	pause: { reason?: string };
	resume: void;
	initialized: void;
	error: Error;
}

export interface CacheConfig {
	enabled: boolean;
	ttl: number;
	maxSize: number;
	allowedTools?: string[];
	toolSpecificTTL?: Record<string, number>;
	default: number;
}

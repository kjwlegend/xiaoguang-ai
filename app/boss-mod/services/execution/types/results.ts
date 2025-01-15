import { ExecutionTask, ActionStep } from "../types";

// 执行结果接口
export interface ExecutionResult {
	success: boolean;
	task: ExecutionTask;
	output: any[];
	steps: ActionStep[];
	metrics: ExecutionMetrics;
	error?: Error;
}

// 执行指标接口
export interface ExecutionMetrics {
	duration: number;
	toolsUsed: string[];
	memoryAccessed: number;
	stepMetrics: StepMetrics[];
}

// 步骤指标接口
export interface StepMetrics {
	stepId: string;
	type: string;
	duration: number;
	toolCalls: number;
	memoryAccesses: number;
	success: boolean;
	error?: string;
}

// 工具执行结果
export interface ToolExecutionResult {
	success: boolean;
	result: any;
	error?: Error;
	duration: number;
	metadata?: {
		cacheHit?: boolean;
		retries?: number;
		resourceUsage?: {
			memory: number;
			cpu: number;
			network: number;
		};
	};
}

// 步骤执行结果
export interface StepExecutionResult {
	success: boolean;
	output: any;
	error?: Error;
	type: "tool" | "text" | "error";
	toolUsed?: string;
	fromCache?: boolean;
	stepId: string;
	duration: number;
	metrics?: StepMetrics;
}

// 反思结果
export interface ReflectionResult {
	success: boolean;
	quality: {
		score: number;
		strengths: string[];
		weaknesses: string[];
	};
	improvements: Array<
		| {
				[key: string]: string | number | boolean;
		  }
		| string
	>;
	learnings: Array<{
		concept: string;
		context: string;
		importance: number;
	}>;
	needsReplanning: boolean;
	replanningReason?: string;
	summary?: string;
}

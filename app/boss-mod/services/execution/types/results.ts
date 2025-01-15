import { ExecutionTask, ActionStep, Tool, TaskMemory } from "../types";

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
	resourceUsage: ResourceMetrics;
	performance: PerformanceMetrics;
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

// 资源使用指标
export interface ResourceMetrics {
	memoryUsage: number;
	cpuTime: number;
	networkCalls: number;
	toolCalls: {
		[toolId: string]: {
			calls: number;
			errors: number;
			totalDuration: number;
		};
	};
}

// 性能指标
export interface PerformanceMetrics {
	averageStepDuration: number;
	averageToolCallDuration: number;
	successRate: number;
	errorRate: number;
	memoryUtilization: number;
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
	improvements: string[];
	learnings: {
		concept: string;
		description: string;
		applicability: string[];
	}[];
	metrics: ExecutionMetrics;
	summary?: string;
}

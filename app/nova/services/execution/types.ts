import { ExecutionMetadata, Task, TaskStatus } from "../tasks/types";
import { Tool } from "../tools/types";
import { TaskMemory } from "../memory/types";
import { ToolExecutionResult } from "./types/results";
import { ExecutionStep } from "./types/execution";
import { PlanningConstraints } from "../../components/workspace/planning/types";
// 基础类型
export interface ExecutionContext {
	// 基础信息
	goal: string;
	projectId: string;
	taskSummary: string;
	constraints: Partial<PlanningConstraints>;
	isExecuting: boolean;

	// 任务相关
	tasks: {
		current: ExecutionTask;
		history: ExecutionTask[];
	};

	// 执行状态
	state: {
		status: TaskStatus;
		startTime?: number;
		taskExecutions: {
			[taskId: string]: {
				steps: {
					current?: ExecutionStep;
					completed: ExecutionStep[];
					pending: ExecutionStep[];
				};
				results: {
					[stepId: string]: {
						type: string;
						output: any;
						timestamp: number;
						toolUsed?: string;
						fromCache?: boolean;
						duration?: number;
						status: "success" | "error";
					};
				};
				error?: Error;
			};
		};
	};

	// 工具和记忆
	tools: Record<string, Tool>;
	memory: TaskMemory[];
}

export interface ExecutionTask extends Task {
	executionContext?: ExecutionMetadata;
}

export interface ExecutionAnalysis {
	plan: ExecutionStep[];
	// taskAnalysisHistory?: TaskAnalysisHistory;
}

// 工具和步骤相关类型
export interface ToolExecutor {
	initialize(): Promise<void>;
	getAvailableTools(): Promise<Record<string, Tool>>;
	selectTool(context: ExecutionContext, requirement: string): Promise<Tool>;
	executeTool(tool: Tool, params: any): Promise<ToolExecutionResult>;
}

// 缓存相关类型
export interface CacheConfig {
	enabled: boolean;
	ttl: number;
	maxSize: number;
	toolSpecificTTL: Record<string, number>;
	default: number;
}

// 验证相关类型
export interface ValidationResult {
	isValid: boolean;
	errors?: string[];
	warnings?: string[];
	suggestions?: string[];
	modifiedPlan?: ExecutionStep[];
}

export interface ToolValidation {
	toolId: string;
	isAvailable: boolean;
	capabilities: string[];
	constraints: {
		maxInputSize?: number;
		rateLimit?: number;
		concurrencyLimit?: number;
	};
	alternatives?: string[];
}

// 输出相关类型
export interface OutputGenerationOptions {
	format?: "markdown" | "json" | "text";
	includeMetrics?: boolean;
	includeDiagnostics?: boolean;
}

export interface FileOperation {
	operation: "write" | "append" | "delete";
	path: string;
	content?: string;
	metadata?: Record<string, any>;
}

// 上下文相关类型
export interface ContextState {
	status: TaskStatus;
	startTime?: number;
	step: number;
	results: any[];
	error?: Error;
}

export interface ContextSnapshot {
	timestamp: number;
	state: ContextState;
	memory: TaskMemory[];
}

// 内存管理相关类型
export interface MemoryStorageOptions {
	importance?: number;
	tags?: string[];
	metadata?: Record<string, any>;
}

// 从 events.ts 导出
export * from "./types/events";
export * from "./types/results";
export * from "./types/execution";

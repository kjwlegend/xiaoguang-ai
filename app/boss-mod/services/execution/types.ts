import { ExecutionMetadata, Task, TaskStatus } from "../tasks/types";
import { Tool } from "../tools/types";
import { TaskMemory } from "../memory/types";
import { ToolExecutionResult } from "./types/results";
// 基础类型
export interface ExecutionContext {
	task: ExecutionTask;
	goal: string;
	projectId: string;
	taskSummary: string;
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

export interface ExecutionTask extends Task {
	executionContext?: ExecutionMetadata;
}

// 分析相关类型
export interface TaskAnalysisHistory {
	goal: string;
	steps: {
		id: string;
		type: string;
		content: string;
		tools?: string[];
	}[];
}

export interface ExecutionAnalysis {
	plan: ActionStep[];
	// taskAnalysisHistory?: TaskAnalysisHistory;
}

// 工具和步骤相关类型
export interface ActionStep {
	id: string;
	type: "analysis" | "action" | "reflection";
	content: string;
	tools?: string[];
	expectedOutcome?: string;
	metadata?: {
		confidence: number;
		priority: number;
		dependencies?: string[];
		estimatedDuration?: number;
	};
}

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
	modifiedPlan?: ActionStep[];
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

export interface ExecutionEventMap {
	"execution:started": {
		taskId: string;
		metadata: ExecutionMetadata;
	};
	"execution:completed": {
		taskId: string;
		metadata: ExecutionMetadata;
	};
	"execution:failed": {
		taskId: string;
		error: Error;
		metadata: ExecutionMetadata;
	};
	"execution:paused": {
		taskId: string;
		reason: string;
	};
	"step:started": StepEvent;
	"step:completed": StepEvent;
	"step:failed": StepEvent & { error: Error };
}

// 从 events.ts 导出
export * from "./types/events";
// 从 results.ts 导出
export * from "./types/results";

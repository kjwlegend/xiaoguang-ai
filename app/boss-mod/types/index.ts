import { Tool } from "../services/tools/types";

// 基础类型
export type TaskStatus =
	| "pending"
	| "processing"
	| "completed"
	| "failed"
	| "approved"
	| "blocked"
	| "rejected"
	| "running"
	| "paused"
	| "blocked";
export type TaskType = "task" | "task_group";
export type TaskPriority = 1 | 2 | 3 | 4 | 5;

type Dependencies = string[];

interface MetaData {
	type?: string;
	estimatedTime?: string;
	domain?: string;
	parentId?: string;
	complexity?: number;
	priority?: TaskPriority;
	language?: string;
	style?: string;
	tags?: string[];
	order?: number;
	dependencies?: Dependencies;
}
// 任务基础接口
export interface BaseTask {
	id: string;
	title: string;
	description: string;
	type: TaskType;
	status: TaskStatus;
	priority: TaskPriority;
	dependencies: Dependencies;
	metadata?: MetaData;
}

export interface ThoughtNode extends BaseTask {
	content: string;
	timestamp: string;
	children?: ThoughtNode[];
	taskSummary?: string;
}

// Planning 相关类型
export interface PlanningTask extends BaseTask {
	groupId: string;
	subTasks?: PlanningTask[];
}

export interface PlanningResult {
	taskGroups: Array<{
		id: string;
		title: string;
		tasks: PlanningTask[];
	}>;
	taskSummary: string;
	metadata: MetaData;
}

// 记忆相关

export type MemoryType =
	| "experience" // 经验记忆
	| "solution" // 解决方案
	| "error" // 错误记录
	| "concept" // 概念知识
	| "reflection" // 反思总结
	| "validation" // 验证结果
	| "search"; // 搜索记忆

export interface ReflectionQuality {
	score: number; // 1-10 rating
	strengths: string[];
	weaknesses: string[];
}

export interface ReflectionLearning {
	concept: string;
	context: string;
	importance: number; // 1-5 rating
}

export interface TaskMemory {
	id: string;
	type: MemoryType;
	content: string;
	timestamp: string;
	taskContext: {
		taskId: string;
		taskType: string;
		taskGoal: string;
		problemDomain: string;
		toolsUsed: string[];
	};
	relationships: {
		relatedTasks: string[];
		dependencies: string[];
		concepts: string[];
	};
	metadata?: {
		tags?: string[];
		importance?: number;
		useCount?: number;
		lastAccessed?: string;
		successRate?: number;
		reflection?: {
			success: boolean;
			quality: number; // 1-10 rating
			strengths: string[];
			weaknesses: string[];
			improvements: Array<{
				type: "process" | "output" | "efficiency";
				description: string;
				priority: "high" | "medium" | "low";
			}>;
			learnings: Array<{
				concept: string;
				context: string;
				importance: number; // 1-5 rating
			}>;
			needsReplanning: boolean;
			replanningReason?: string;
		};
	};
}

// Memory 相关类型
export interface MemoryQuery {
	taskType?: string;
	domain?: string;
	tools?: string[];
	timeRange?: {
		start: string;
		end: string;
	};
	tags?: string[];
	importance?: number;
}

export interface MemorySearchResult {
	memories: TaskMemory[];
	relevance: number;
	source: "domain" | "tags" | "taskType";
}

export interface MemoryAnalytics {
	totalMemories: number;
	domainDistribution: Record<string, number>;
	conceptFrequency: Record<string, number>;
	averageImportance: number;
}

// Action 相关类型
export type ActionType =
	| "execute"
	| "use_tool"
	| "save_memory"
	| "reflection"
	| "output";

export interface ActionStep {
	id: string;
	taskId: string;
	type: ActionType;
	content: string;
	timestamp: string;
	status: TaskStatus;
	llmResponse?: string;
	input?: Record<string, any>;
	tools?: string[];
	toolResponse?: {
		toolName?: string;
		toolResponse?: string;
	};
	functionCall?: {
		name: string;
		arguments: Record<string, any>;
		result: any;
	};
	reflectionResponse?: {
		thought?: string;
		reasoning?: string;
		plan?: string;
	};
	expectedOutcome?: string;
	metadata?: {
		memoryId?: string;
		startTime?: number;
		endTime?: number;
		duration?: number;
		attempts?: number;
		fromCache?: boolean;
		validation?: {
			isValid: boolean;
			reason: string;
		};
		error?: string;
	};
	_toolsMap?: Record<string, Tool>;
}

export interface ActionNode {
	id: string;
	taskId: string;
	taskContent: string;
	status: TaskStatus;
	timestamp: string;
	steps: ActionStep[];
	metadata?: {
		duration?: number;
		result?: any;
		error?: string;
	};
}

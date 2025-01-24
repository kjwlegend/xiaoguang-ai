import { BaseTask } from "../tasks/types";
import { ReflectionResult, ExecutionStep } from "../execution/types";
import { TaskType } from "../tasks/types";
import { EventEmitter } from "events";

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
		taskType: TaskType;
		taskGoal: string;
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
		reflection?: ReflectionResult;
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

export interface MemoryService extends EventEmitter {
	// 基础操作
	storeMemory(memory: Partial<TaskMemory>): Promise<void>;
	retrieveMemory(id: string): Promise<TaskMemory | null>;
	updateMemory(id: string, updates: Partial<TaskMemory>): Promise<void>;
	deleteMemory(id: string): Promise<void>;

	// 高级查询
	findSimilarMemories(memory: TaskMemory): Promise<TaskMemory[]>;
	getMemoryAnalytics(): Promise<MemoryAnalytics>;

	findContextMemories(task: BaseTask, limit?: number): Promise<TaskMemory[]>;
	findStepMemories(step: ExecutionStep, limit?: number): Promise<TaskMemory[]>;
	findAnalysisMemories(task: BaseTask, limit?: number): Promise<TaskMemory[]>;

	// 记忆管理
	consolidateMemories(domain: string): Promise<void>;
	pruneMemories(threshold: number): Promise<void>;
	clear(): Promise<void>;
}

export interface MemoryServiceEvents {
	initialized: () => void;
	memoryUpdated: (memory: TaskMemory) => void;
	memoryDeleted: (id: string) => void;
	memoryAdded: (memory: TaskMemory) => void;
	memoryConsolidated: (domain: string) => void;
	memoryError: (error: Error) => void;
	memoryCleared: () => void;
}

export type MemoryType = "experience" | "solution" | "error" | "concept";

export interface TaskMemory {
	id: string;
	type: MemoryType;
	content: string;
	timestamp: string;
	taskContext: {
		taskId: string;
		taskType: string;
		problemDomain: string;
		toolsUsed: string[];
	};
	relationships: {
		relatedTasks: string[];
		dependencies: string[];
		concepts: string[];
	};
	metadata: {
		importance: number;
		useCount: number;
		lastAccessed: string;
		successRate: number;
		tags: string[];
		improvements?: Array<{
			type: "process" | "output" | "efficiency";
			description: string;
			priority: "high" | "medium" | "low";
		}>;
		[key: string]: any;
	};
}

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

export interface MemoryService {
	// 基础操作
	storeMemory(memory: Partial<TaskMemory>): Promise<void>;
	retrieveMemory(id: string): Promise<TaskMemory | null>;
	updateMemory(id: string, updates: Partial<TaskMemory>): Promise<void>;
	deleteMemory(id: string): Promise<void>;

	// 高级查询
	searchMemories(query: MemoryQuery): Promise<TaskMemory[]>;
	findSimilarMemories(memory: TaskMemory): Promise<TaskMemory[]>;
	getRecentMemories(limit?: number): Promise<TaskMemory[]>;

	// 记忆分析
	analyzeMemoryUsage(memoryId: string): Promise<MemoryAnalytics>;
	findRelatedConcepts(memoryId: string): Promise<string[]>;
	getMemoryGraph(memoryId: string): Promise<MemoryGraph>;
}

export interface MemoryAnalytics {
	useFrequency: number;
	successRate: number;
	lastAccessed: string;
	relatedTasksCount: number;
	conceptsUsed: string[];
	importanceScore: number;
}

export interface MemoryGraph {
	nodes: Array<{
		id: string;
		type: MemoryType;
		importance: number;
	}>;
	edges: Array<{
		source: string;
		target: string;
		relationship: "related" | "dependency" | "concept";
		strength: number;
	}>;
}

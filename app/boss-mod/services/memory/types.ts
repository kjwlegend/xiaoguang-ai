import type {
	TaskMemory,
	MemoryQuery,
	MemorySearchResult,
	MemoryAnalytics,
	BaseTask,
	ActionStep,
} from "../../types";

export interface MemoryService {
	// 基础操作
	storeMemory(memory: Partial<TaskMemory>): Promise<void>;
	retrieveMemory(id: string): Promise<TaskMemory | null>;
	updateMemory(id: string, updates: Partial<TaskMemory>): Promise<void>;
	deleteMemory(id: string): Promise<void>;

	// 高级查询
	findSimilarMemories(memory: TaskMemory): Promise<TaskMemory[]>;
	getMemoryAnalytics(): Promise<MemoryAnalytics>;

	findContextMemories(task: BaseTask, limit?: number): Promise<TaskMemory[]>;
	findStepMemories(step: ActionStep, limit?: number): Promise<TaskMemory[]>;
	findAnalysisMemories(task: BaseTask, limit?: number): Promise<TaskMemory[]>;

	// 记忆管理
	consolidateMemories(domain: string): Promise<void>;
	pruneMemories(threshold: number): Promise<void>;
}

export interface MemoryServiceEvents {
	initialized: () => void;
	memoryStored: (memory: TaskMemory) => void;
	memoryUpdated: (memory: TaskMemory) => void;
	memoryDeleted: (id: string) => void;
	memoryAdded: (memory: TaskMemory) => void;
	memoryConsolidated: (domain: string) => void;
	memoryError: (error: Error) => void;
	memoryCleared: () => void;
}

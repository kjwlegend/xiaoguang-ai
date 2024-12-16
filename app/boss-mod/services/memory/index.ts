import { EventEmitter } from "events";
import type {
	TaskMemory,
	MemoryQuery,
	MemorySearchResult,
	MemoryAnalytics,
} from "../../types";
import type { MemoryService, MemoryServiceEvents } from "./types";
import { workspaceManager } from "../workspace/manager";

interface GeneralizedConcept {
	concept: string;
	relatedConcepts: string[];
	commonPatterns: string[];
	applicableDomains: string[];
	confidence: number;
}

interface MemoryCluster {
	centroid: TaskMemory;
	members: TaskMemory[];
	commonConcepts: string[];
	averageImportance: number;
}

export class MemoryServiceImpl extends EventEmitter implements MemoryService {
	private isInitialized = false;
	private memories: Map<string, TaskMemory> = new Map();
	private conceptIndex: Map<string, Set<string>> = new Map(); // concept -> memoryIds
	private taskIndex: Map<string, Set<string>> = new Map(); // taskId -> memoryIds
	private domainIndex: Map<string, Set<string>> = new Map(); // domain -> memoryIds

	constructor() {
		super();
	}

	on<E extends keyof MemoryServiceEvents>(
		event: E,
		listener: MemoryServiceEvents[E],
	): this {
		return super.on(event, listener);
	}

	emit<E extends keyof MemoryServiceEvents>(
		event: E,
		...args: Parameters<MemoryServiceEvents[E]>
	): boolean {
		return super.emit(event, ...args);
	}

	getMemoryAnalytics(): Promise<MemoryAnalytics> {
		throw new Error("Method not implemented.");
	}

	public async initialize(): Promise<void> {
		if (this.isInitialized) {
			console.warn("[MemoryService] Already initialized");
			return;
		}

		console.log("[MemoryService] Initializing...");

		const space = workspaceManager;
		const state = await space.getState();

		this.memories = new Map(state.memories.map((m: TaskMemory) => [m.id, m]));

		// 只在首次初始化时设置事件监听器
		this.setupEventListeners();

		this.isInitialized = true;
		this.emit("initialized");
	}

	public async dispose(): Promise<void> {
		console.log("[MemoryService] Disposing...");

		// 移除所有事件监听器
		this.removeAllListeners();

		// 清理数据
		// await this.clear();

		this.isInitialized = false;
	}

	public async clear(): Promise<void> {
		console.log("[MemoryService] Clearing all memories...");

		this.memories.clear();
		this.conceptIndex.clear();
		this.taskIndex.clear();
		this.domainIndex.clear();

		console.log("[MemoryService] About to emit memoryCleared event");
		this.emit("memoryCleared");
	}

	private setupEventListeners(): void {
		// 只移除特定的内部监听器
		this.removeListener("memoryStored", this.indexMemory);
		this.removeListener("memoryAdded", this.indexMemory);
		this.removeListener("memoryUpdated", this.reindexMemory);
		this.removeListener("memoryDeleted", this.removeFromIndexes);

		// 重新添加内部监听器
		this.on("memoryStored", this.indexMemory.bind(this));
		this.on("memoryAdded", this.indexMemory.bind(this));
		this.on("memoryUpdated", this.reindexMemory.bind(this));
		this.on("memoryDeleted", this.removeFromIndexes.bind(this));
	}

	// 基础操作
	async storeMemory(memory: Partial<TaskMemory>): Promise<void> {
		const fullMemory = this.createFullMemory(memory);

		// 存储到内存中
		this.memories.set(fullMemory.id, fullMemory);
		this.indexMemory(fullMemory);
		console.log(
			"[MemoryService] About to emit memoryStored event:",
			fullMemory,
		);

		// 触发事件
		this.emit("memoryStored", fullMemory);
	}

	private createFullMemory(memory: Partial<TaskMemory>): TaskMemory {
		return {
			id: memory.id || `memory-${Date.now()}`,
			type: memory.type || "error",
			content: memory.content || "",
			timestamp: memory.timestamp || new Date().toISOString(),
			taskContext: {
				taskId: memory.taskContext?.taskId || "",
				taskGoal: memory.taskContext?.taskGoal || "",
				taskType: memory.taskContext?.taskType || "",
				problemDomain: memory.taskContext?.problemDomain || "",
				toolsUsed: memory.taskContext?.toolsUsed || [],
			},
			relationships: {
				relatedTasks: memory.relationships?.relatedTasks || [],
				dependencies: memory.relationships?.dependencies || [],
				concepts: memory.relationships?.concepts || [],
			},
			metadata: {
				importance: memory.metadata?.importance || 0,
				useCount: memory.metadata?.useCount || 0,
				lastAccessed: memory.metadata?.lastAccessed || new Date().toISOString(),
				successRate: memory.metadata?.successRate || 0,
				tags: memory.metadata?.tags || [],
				improvements: memory.metadata?.improvements || [],
			},
		};
	}

	async retrieveMemory(id: string): Promise<TaskMemory | null> {
		const memory = this.memories.get(id);
		if (memory) {
			await this.updateAccessMetadata(memory);
		}
		return memory || null;
	}

	async updateMemory(id: string, updates: Partial<TaskMemory>): Promise<void> {
		const memory = this.memories.get(id);
		if (!memory) throw new Error(`Memory ${id} not found`);

		const updatedMemory = {
			...memory,
			...updates,
			metadata: {
				...memory.metadata,
				...updates.metadata,
			},
		};

		this.memories.set(id, updatedMemory);
		this.emit("memoryUpdated", updatedMemory);
	}

	async deleteMemory(id: string): Promise<void> {
		this.memories.delete(id);
		this.emit("memoryDeleted", id);
	}

	// 高级查询
	async searchMemories(query: MemoryQuery): Promise<MemorySearchResult[]> {
		let results = Array.from(this.memories.values());

		// 应用过滤条件
		if (query.taskType) {
			results = results.filter(
				(m) => m.taskContext.taskType === query.taskType,
			);
		}

		if (query.domain) {
			results = results.filter(
				(m) => m.taskContext.problemDomain === query.domain,
			);
		}

		if (query.tools?.length) {
			results = results.filter((m) =>
				query.tools!.some((tool) => m.taskContext.toolsUsed.includes(tool)),
			);
		}

		if (query.timeRange) {
			results = results.filter((m) => {
				const timestamp = new Date(m.timestamp).getTime();
				const start = new Date(query.timeRange!.start).getTime();
				const end = new Date(query.timeRange!.end).getTime();
				return timestamp >= start && timestamp <= end;
			});
		}

		if (query.tags?.length) {
			results = results.filter((m) =>
				query.tags!.some((tag) => m.metadata?.tags?.includes(tag) || false),
			);
		}

		if (query.importance !== undefined) {
			results = results.filter(
				(m) => m.metadata?.importance! >= query.importance!,
			);
		}

		return results.map((memory) => ({
			memories: [memory],
			relevance: this.calculateRelevance(memory, query),
			source: this.determineSource(memory, query),
		}));
	}

	private calculateRelevance(memory: TaskMemory, query: MemoryQuery): number {
		// 实现相关度计算逻辑
		return 1.0;
	}

	private determineSource(
		memory: TaskMemory,
		query: MemoryQuery,
	): "domain" | "tags" | "taskType" {
		// 实现来源判断逻辑
		return "domain";
	}

	async findSimilarMemories(memory: TaskMemory): Promise<TaskMemory[]> {
		// 1. 基于任务上下文查找
		const contextMatches = Array.from(this.memories.values()).filter(
			(m) =>
				m.taskContext.taskType === memory.taskContext.taskType ||
				m.taskContext.problemDomain === memory.taskContext.problemDomain,
		);

		// 2. 基于概念关联查找
		const conceptMatches = this.findMemoriesByConcepts(
			memory.relationships.concepts,
		);

		// 3. 合并结果并计算相似度分数
		const results = new Map<string, { memory: TaskMemory; score: number }>();

		[...contextMatches, ...conceptMatches].forEach((m) => {
			if (m.id === memory.id) return;

			const score = this.calculateSimilarityScore(memory, m);
			results.set(m.id, { memory: m, score });
		});

		// 4. 排序并返回结果
		return Array.from(results.values())
			.sort((a, b) => b.score - a.score)
			.map((r) => r.memory);
	}

	async getRecentMemories(limit = 10): Promise<TaskMemory[]> {
		return Array.from(this.memories.values())
			.sort(
				(a, b) =>
					new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
			)
			.slice(0, limit);
	}

	// 记忆分析
	async analyzeMemoryUsage(memoryId: string): Promise<MemoryAnalytics> {
		const memory = await this.retrieveMemory(memoryId);
		if (!memory) throw new Error(`Memory ${memoryId} not found`);

		return {
			totalMemories: 1,
			domainDistribution: { [memory.taskContext.problemDomain]: 1 },
			conceptFrequency: memory.relationships.concepts.reduce(
				(acc, concept) => {
					acc[concept] = 1;
					return acc;
				},
				{} as Record<string, number>,
			),
			averageImportance: memory.metadata?.importance || 0,
		};
	}

	async findRelatedConcepts(memoryId: string): Promise<string[]> {
		const memory = await this.retrieveMemory(memoryId);
		if (!memory) throw new Error(`Memory ${memoryId} not found`);

		const directConcepts = new Set(memory.relationships.concepts);
		const relatedMemories = await this.findSimilarMemories(memory);

		relatedMemories.forEach((m) => {
			m.relationships.concepts.forEach((c) => directConcepts.add(c));
		});

		return Array.from(directConcepts);
	}

	// 私有辅助方法
	private async updateAccessMetadata(memory: TaskMemory): Promise<void> {
		await this.updateMemory(memory.id, {
			metadata: {
				...memory.metadata,
				useCount: memory.metadata?.useCount! + 1,
				lastAccessed: new Date().toISOString(),
			},
		});
	}

	private indexMemory(memory: TaskMemory): void {
		// console.log("[MemoryService] Indexing memory:", memory);
		// 索引概念
		memory.relationships.concepts.forEach((concept) => {
			const memoryIds = this.conceptIndex.get(concept) || new Set();
			memoryIds.add(memory.id);
			this.conceptIndex.set(concept, memoryIds);
		});

		// 索引任务
		const taskIds = new Set([
			memory.taskContext.taskId,
			...memory.relationships.relatedTasks,
		]);
		taskIds.forEach((taskId) => {
			const memoryIds = this.taskIndex.get(taskId) || new Set();
			memoryIds.add(memory.id);
			this.taskIndex.set(taskId, memoryIds);
		});

		// 索引领域
		const domain = memory.taskContext.problemDomain;
		const domainMemories = this.domainIndex.get(domain) || new Set();
		domainMemories.add(memory.id);
		this.domainIndex.set(domain, domainMemories);
	}

	private reindexMemory(memory: TaskMemory): void {
		this.removeFromIndexes(memory.id);
		this.indexMemory(memory);
	}

	private removeFromIndexes(memoryId: string): void {
		// 从所有索引中移除
		this.conceptIndex.forEach((memoryIds) => memoryIds.delete(memoryId));
		this.taskIndex.forEach((memoryIds) => memoryIds.delete(memoryId));
		this.domainIndex.forEach((memoryIds) => memoryIds.delete(memoryId));
	}

	private findMemoriesByConcepts(concepts: string[]): TaskMemory[] {
		const memoryIds = new Set<string>();
		concepts.forEach((concept) => {
			const ids = this.conceptIndex.get(concept);
			if (ids) {
				ids.forEach((id) => memoryIds.add(id));
			}
		});
		return Array.from(memoryIds)
			.map((id) => this.memories.get(id)!)
			.filter(Boolean);
	}

	private calculateSimilarityScore(a: TaskMemory, b: TaskMemory): number {
		let score = 0;

		// 任务类型匹配
		if (a.taskContext.taskType === b.taskContext.taskType) score += 0.3;

		// 问题领域匹配
		if (a.taskContext.problemDomain === b.taskContext.problemDomain)
			score += 0.3;

		// 工具使用重叠
		const toolOverlap = a.taskContext.toolsUsed.filter((tool) =>
			b.taskContext.toolsUsed.includes(tool),
		).length;
		score +=
			(toolOverlap /
				Math.max(
					a.taskContext.toolsUsed.length,
					b.taskContext.toolsUsed.length,
				)) *
			0.2;

		// 概念重叠
		const conceptOverlap = a.relationships.concepts.filter((concept) =>
			b.relationships.concepts.includes(concept),
		).length;
		score +=
			(conceptOverlap /
				Math.max(
					a.relationships.concepts.length,
					b.relationships.concepts.length,
				)) *
			0.2;

		return score;
	}

	private calculateRelationshipStrength(
		sourceId: string,
		targetId: string,
	): number {
		const source = this.memories.get(sourceId);
		const target = this.memories.get(targetId);
		if (!source || !target) return 0;

		return this.calculateSimilarityScore(source, target);
	}

	private calculateMemoryDecay(memory: TaskMemory): number {
		const now = Date.now();
		const lastAccessed = new Date(memory.metadata?.lastAccessed!).getTime();
		const daysSinceLastAccess = (now - lastAccessed) / (1000 * 60 * 60 * 24);

		// 使用指数衰减函数
		const decayRate = 0.1; // 可调整的衰减率
		return Math.exp(-decayRate * daysSinceLastAccess);
	}

	private sortByRelevance(memories: TaskMemory[]): TaskMemory[] {
		return memories.sort((a, b) => {
			const decayA = this.calculateMemoryDecay(a);
			const decayB = this.calculateMemoryDecay(b);

			const scoreA =
				(a.metadata?.importance! * 0.4 +
					a.metadata?.useCount! * 0.3 +
					a.metadata?.successRate! * 0.3) *
				decayA;

			const scoreB =
				(b.metadata?.importance! * 0.4 +
					b.metadata?.useCount! * 0.3 +
					b.metadata?.successRate! * 0.3) *
				decayB;

			return scoreB - scoreA;
		});
	}

	async consolidateMemories(domain: string): Promise<void> {
		const clusters = await this.createMemoryClusters(domain);
		clusters.forEach((cluster) => {
			this.processCluster(cluster);
		});
	}

	private async createMemoryClusters(domain: string): Promise<MemoryCluster[]> {
		const domainMemories = Array.from(this.memories.values()).filter(
			(m) => m.taskContext.problemDomain === domain,
		);

		// 基于相似度聚类
		const clusters: MemoryCluster[] = [];
		const processed = new Set<string>();

		for (const memory of domainMemories) {
			if (processed.has(memory.id)) continue;

			const cluster: MemoryCluster = {
				centroid: memory,
				members: [memory],
				commonConcepts: [...memory.relationships.concepts],
				averageImportance: memory.metadata?.importance || 0,
			};

			// 找到相似的记忆
			const similar = await this.findSimilarMemories(memory);
			for (const sim of similar) {
				if (processed.has(sim.id)) continue;
				if (this.calculateSimilarityScore(memory, sim) > 0.7) {
					// 相似度阈值
					cluster.members.push(sim);
					processed.add(sim.id);

					// 更新共同概念
					cluster.commonConcepts = cluster.commonConcepts.filter((concept) =>
						sim.relationships.concepts.includes(concept),
					);

					// 更新平均重要性
					cluster.averageImportance =
						cluster.members.reduce(
							(acc, m) => acc + (m.metadata?.importance || 0),
							0,
						) / cluster.members.length;
				}
			}

			clusters.push(cluster);
			processed.add(memory.id);
		}

		return clusters;
	}

	private processCluster(cluster: MemoryCluster): void {
		// 处理聚类的逻辑
	}

	async generalizeKnowledge(concepts: string[]): Promise<GeneralizedConcept[]> {
		const generalizations: GeneralizedConcept[] = [];

		for (const concept of concepts) {
			// 找到所有相关记忆
			const relatedMemories = this.findMemoriesByConcepts([concept]);

			// 分析共现概念
			const conceptFrequency = new Map<string, number>();
			const domainFrequency = new Map<string, number>();

			relatedMemories.forEach((memory) => {
				memory.relationships.concepts.forEach((c) => {
					if (c !== concept) {
						conceptFrequency.set(c, (conceptFrequency.get(c) || 0) + 1);
					}
				});

				domainFrequency.set(
					memory.taskContext.problemDomain,
					(domainFrequency.get(memory.taskContext.problemDomain) || 0) + 1,
				);
			});

			// 提取常见模式
			const commonPatterns = Array.from(conceptFrequency.entries())
				.filter(([_, freq]) => freq > relatedMemories.length * 0.3)
				.map(([c, _]) => c);

			// 识别适用领域
			const applicableDomains = Array.from(domainFrequency.entries())
				.filter(([_, freq]) => freq > 2)
				.map(([domain, _]) => domain);

			generalizations.push({
				concept,
				relatedConcepts: commonPatterns,
				commonPatterns: this.extractPatterns(relatedMemories),
				applicableDomains,
				confidence: this.calculateGeneralizationConfidence(
					relatedMemories.length,
				),
			});
		}

		return generalizations;
	}

	private extractPatterns(memories: TaskMemory[]): string[] {
		// 实现模式提取逻辑
		// 可以基于任务类型、工具使用、成功率等因素
		return [];
	}

	private calculateGeneralizationConfidence(sampleSize: number): number {
		// 基于样本大小计算置信度
		return Math.min(0.3 + sampleSize * 0.1, 1.0);
	}

	async pruneMemories(): Promise<void> {
		// 实现���忆清理逻辑
		const now = Date.now();
		const oldMemories = Array.from(this.memories.values()).filter((memory) => {
			const age = now - new Date(memory.timestamp).getTime();
			return age > 30 * 24 * 60 * 60 * 1000; // 30天
		});

		oldMemories.forEach((memory) => {
			this.memories.delete(memory.id);
		});
	}
}

// 创建单例实例
export const memoryService = new MemoryServiceImpl();

// 确保在应用退出时进行清理
// if (typeof window !== "undefined") {
// 	window.addEventListener("beforeunload", () => {
// 		memoryService.dispose();
// 	});
// }

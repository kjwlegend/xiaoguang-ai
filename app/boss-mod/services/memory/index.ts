import {
	type TaskMemory,
	type MemoryService,
	type MemoryQuery,
	type MemoryAnalytics,
	type MemoryGraph,
} from "./types";
import { EventEmitter } from "events";

interface MemoryCluster {
	centroid: TaskMemory;
	members: TaskMemory[];
	commonConcepts: string[];
	averageImportance: number;
}

interface GeneralizedConcept {
	concept: string;
	relatedConcepts: string[];
	commonPatterns: string[];
	applicableDomains: string[];
	confidence: number;
}

export class MemoryServiceImpl extends EventEmitter implements MemoryService {
	private memories: Map<string, TaskMemory> = new Map();
	private conceptIndex: Map<string, Set<string>> = new Map(); // concept -> memoryIds
	private taskIndex: Map<string, Set<string>> = new Map(); // taskId -> memoryIds
	private domainIndex: Map<string, Set<string>> = new Map(); // domain -> memoryIds

	constructor() {
		super();
		this.setupIndexes();
	}

	private setupIndexes() {
		// 设置索引更新监听器
		this.on("memoryAdded", (memory: TaskMemory) => this.indexMemory(memory));
		this.on("memoryUpdated", (memory: TaskMemory) =>
			this.reindexMemory(memory),
		);
		this.on("memoryDeleted", (id: string) => this.removeFromIndexes(id));
	}

	// 基础操作
	async storeMemory(memory: Partial<TaskMemory>): Promise<void> {
		// 确保必要的字段都存在
		const fullMemory: TaskMemory = {
			id: memory.id || `memory-${Date.now()}`,
			type: memory.type || "error",
			content: memory.content || "",
			timestamp: memory.timestamp || new Date().toISOString(),
			taskContext: memory.taskContext || {
				taskId: "",
				taskType: "",
				problemDomain: "",
				toolsUsed: [],
			},
			relationships: memory.relationships || {
				relatedTasks: [],
				dependencies: [],
				concepts: [],
			},
			metadata: memory.metadata || {
				importance: 1,
				useCount: 0,
				lastAccessed: new Date().toISOString(),
				successRate: 0,
				tags: [],
			},
		};

		// 存储记忆
		this.memories.set(fullMemory.id, fullMemory);
		this.indexMemory(fullMemory);
		this.emit("memoryStored", fullMemory);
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
	async searchMemories(query: MemoryQuery): Promise<TaskMemory[]> {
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
				query.tags!.some((tag) => m.metadata.tags.includes(tag)),
			);
		}

		if (query.importance !== undefined) {
			results = results.filter(
				(m) => m.metadata.importance >= query.importance!,
			);
		}

		return this.sortByRelevance(results);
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
			useFrequency: memory.metadata.useCount,
			successRate: memory.metadata.successRate,
			lastAccessed: memory.metadata.lastAccessed,
			relatedTasksCount: memory.relationships.relatedTasks.length,
			conceptsUsed: memory.relationships.concepts,
			importanceScore: memory.metadata.importance,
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

	async getMemoryGraph(memoryId: string): Promise<MemoryGraph> {
		const memory = await this.retrieveMemory(memoryId);
		if (!memory) throw new Error(`Memory ${memoryId} not found`);

		const nodes = new Map<string, MemoryGraph["nodes"][0]>();
		const edges = new Set<string>();

		// 添加中心节点
		nodes.set(memory.id, {
			id: memory.id,
			type: memory.type,
			importance: memory.metadata.importance,
		});

		// 添加相关记忆
		const relatedMemories = await this.findSimilarMemories(memory);
		relatedMemories.forEach((m) => {
			nodes.set(m.id, {
				id: m.id,
				type: m.type,
				importance: m.metadata.importance,
			});

			// 添加边
			const edgeKey = `${memory.id}-${m.id}`;
			if (!edges.has(edgeKey)) {
				edges.add(edgeKey);
			}
		});

		return {
			nodes: Array.from(nodes.values()),
			edges: Array.from(edges).map((key) => {
				const [source, target] = key.split("-");
				return {
					source,
					target,
					relationship: "related",
					strength: this.calculateRelationshipStrength(source, target),
				};
			}),
		};
	}

	// 私有辅助方法
	private async updateAccessMetadata(memory: TaskMemory): Promise<void> {
		await this.updateMemory(memory.id, {
			metadata: {
				...memory.metadata,
				useCount: memory.metadata.useCount + 1,
				lastAccessed: new Date().toISOString(),
			},
		});
	}

	private indexMemory(memory: TaskMemory): void {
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
		const lastAccessed = new Date(memory.metadata.lastAccessed).getTime();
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
				(a.metadata.importance * 0.4 +
					a.metadata.useCount * 0.3 +
					a.metadata.successRate * 0.3) *
				decayA;

			const scoreB =
				(b.metadata.importance * 0.4 +
					b.metadata.useCount * 0.3 +
					b.metadata.successRate * 0.3) *
				decayB;

			return scoreB - scoreA;
		});
	}

	async consolidateMemories(domain: string): Promise<MemoryCluster[]> {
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
				averageImportance: memory.metadata.importance,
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
						cluster.members.reduce((acc, m) => acc + m.metadata.importance, 0) /
						cluster.members.length;
				}
			}

			clusters.push(cluster);
			processed.add(memory.id);
		}

		return clusters;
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
}

// 导出默认实例
export const memoryService = new MemoryServiceImpl();

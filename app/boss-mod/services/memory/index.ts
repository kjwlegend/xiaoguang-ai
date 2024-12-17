import { EventEmitter } from "events";
import type {
	TaskMemory,
	MemoryQuery,
	MemorySearchResult,
	MemoryAnalytics,
} from "../../types";
import type { MemoryService, MemoryServiceEvents } from "./types";
import { workspaceManager } from "../workspace/manager";
import { BaseTask, ActionStep } from "../../types";
import { VectorStoreService } from "../vector-store/types";
import { EmbeddingService } from "../vector-store/types";
import { InMemoryVectorStore } from "../vector-store/in-memory";
import { APIEmbeddingService } from "../vector-store/api-embeddings";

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

interface SearchContext {
	content: string; // 主要内容
	goal?: string; // 任务目标
	domain?: string; // 问题领域
	concepts?: string[]; // 相关概念
	taskId?: string; // 任务ID
	relatedTasks?: string[]; // 相关任务
	tools?: string[]; // 使用的工具
	tags?: string[]; // 标签
	type?: string; // 类型
}

export class MemoryServiceImpl extends EventEmitter implements MemoryService {
	private isInitialized = false;
	private memories: Map<string, TaskMemory> = new Map();
	private conceptIndex: Map<string, Set<string>> = new Map(); // concept -> memoryIds
	private taskIndex: Map<string, Set<string>> = new Map(); // taskId -> memoryIds
	private domainIndex: Map<string, Set<string>> = new Map(); // domain -> memoryIds
	private vectorStore: VectorStoreService;
	private embeddingService: EmbeddingService;

	constructor() {
		super();
		this.vectorStore = new InMemoryVectorStore();
		this.embeddingService = new APIEmbeddingService();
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

		// 生成并存储嵌入
		const embedding = await this.generateMemoryEmbedding(fullMemory);
		await this.vectorStore.addVector(fullMemory.id, embedding, {
			type: fullMemory.type,
			domain: fullMemory.taskContext.problemDomain,
		});

		// 触发事件
		this.emit("memoryStored", fullMemory);
	}
	private createFullMemory(memory: Partial<TaskMemory>): TaskMemory {
		const id = memory.id || `memory-${Date.now()}`;

		// 检查ID是否已存在
		if (this.memories.has(id)) {
			throw new Error(`Memory with id ${id} already exists`);
		}

		return {
			id,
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
				reflection: memory.metadata?.reflection && {
					success: memory.metadata.reflection.success,
					quality: memory.metadata.reflection.quality,
					strengths: memory.metadata.reflection.strengths,
					weaknesses: memory.metadata.reflection.weaknesses,
					improvements: memory.metadata.reflection.improvements,
					learnings: memory.metadata.reflection.learnings,
					needsReplanning: memory.metadata.reflection.needsReplanning,
					replanningReason: memory.metadata.reflection.replanningReason,
				},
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

	async findSimilarMemories(memory: TaskMemory): Promise<TaskMemory[]> {
		// 1. 使用 Set 存储已处理的记忆 ID，避免重复
		const processedIds = new Set<string>([memory.id]);

		// 2. 获取候选记忆
		const candidates = new Map<
			string,
			{
				memory: TaskMemory;
				similarityScore: number;
				matchReason: string[];
			}
		>();

		// 3. 基于任务上下文查找
		const contextMatches = Array.from(this.memories.values()).filter(
			(m) =>
				!processedIds.has(m.id) &&
				(m.taskContext.taskType === memory.taskContext.taskType ||
					m.taskContext.problemDomain === memory.taskContext.problemDomain),
		);

		// 4. 基于概念关联查找
		const conceptMatches = this.findMemoriesByConcepts(
			memory.relationships.concepts,
		).filter((m) => !processedIds.has(m.id));

		// 5. 计算相似度并合并结果
		[...contextMatches, ...conceptMatches].forEach((m) => {
			const similarityScore = this.calculateEnhancedSimilarity(memory, m);
			const matchReason = this.determineMatchReasons(memory, m);

			// 只保留相似度超过阈值的记忆
			if (similarityScore >= 0.3) {
				candidates.set(m.id, {
					memory: m,
					similarityScore,
					matchReason,
				});
			}
		});

		// 6. 排序并返回结果
		return Array.from(candidates.values())
			.sort((a, b) => {
				// 优先按相似度排序
				const scoreDiff = b.similarityScore - a.similarityScore;
				if (Math.abs(scoreDiff) > 0.1) return scoreDiff;

				// 相似度接近时，考虑重要性和时间因素
				const importanceA = a.memory.metadata?.importance || 0;
				const importanceB = b.memory.metadata?.importance || 0;
				const timeA = new Date(a.memory.timestamp).getTime();
				const timeB = new Date(b.memory.timestamp).getTime();

				return importanceB + timeB / 1e12 - (importanceA + timeA / 1e12);
			})
			.slice(0, 10) // 限制返回数量
			.map((r) => r.memory);
	}

	private calculateEnhancedSimilarity(a: TaskMemory, b: TaskMemory): number {
		const weights = {
			domain: 0.15,
			content: 0.25,
			taskGoal: 0.25,
			concepts: 0.1,
			taskRelations: 0.15,
			tags: 0.1,
		};

		let scores: Record<string, number> = {};

		// 领域匹配
		scores.domain =
			a.taskContext.problemDomain === b.taskContext.problemDomain ? 1 : 0;

		// 内容相似度
		scores.content = this.calculateEnhancedTextSimilarity(
			a.content,
			b.content,
			[...a.relationships.concepts, ...b.relationships.concepts],
		);

		// 任务目标相���度
		scores.taskGoal = this.calculateEnhancedTextSimilarity(
			a.taskContext.taskGoal,
			b.taskContext.taskGoal,
			[a.taskContext.problemDomain, b.taskContext.problemDomain],
		);

		// 概念相似度
		scores.concepts = this.calculateConceptSimilarity(
			a.relationships.concepts,
			b.relationships.concepts,
		);

		// 任务关系相似度
		scores.taskRelations = this.calculateTaskRelationSimilarity(a, b);

		// 标签相似度
		scores.tags = this.calculateTagSimilarity(
			a.metadata?.tags || [],
			b.metadata?.tags || [],
		);

		// 计算加权总分
		const weightedScore = Object.entries(weights).reduce(
			(total, [key, weight]) => {
				return total + scores[key] * weight;
			},
			0,
		);

		// 应用时间衰减
		const timeDecay = this.calculateMemoryDecay(b);
		const finalScore = weightedScore * timeDecay;

		console.log("[MemoryService] Similarity calculation details:", {
			memoryId: b.id,
			scores,
			weightedScore,
			timeDecay,
			finalScore,
		});

		return finalScore;
	}

	private calculateEnhancedTextSimilarity(
		text1: string,
		text2: string,
		keywords: string[] = [],
	): number {
		if (!text1 || !text2) {
			console.log("[MemoryService] Text similarity skipped - empty input");
			return 0;
		}

		const words1 = this.processText(text1);
		const words2 = this.processText(text2);

		console.log("[MemoryService] Text similarity processing:", {
			text1Length: words1.length,
			text2Length: words2.length,
			keywordsCount: keywords.length,
		});

		// 创建词频映射
		const freq1 = new Map<string, number>();
		const freq2 = new Map<string, number>();

		words1.forEach((word) => freq1.set(word, (freq1.get(word) || 0) + 1));
		words2.forEach((word) => freq2.set(word, (freq2.get(word) || 0) + 1));

		// 计算关键词匹配度
		let keywordScore = 0;
		if (keywords.length > 0) {
			const keywordMatches = keywords.filter(
				(keyword) =>
					freq1.has(keyword.toLowerCase()) && freq2.has(keyword.toLowerCase()),
			).length;
			keywordScore = keywordMatches / keywords.length;
		}

		// 计算余弦相似度
		let dotProduct = 0;
		let norm1 = 0;
		let norm2 = 0;

		const uniqueWords = new Set([...freq1.keys(), ...freq2.keys()]);
		uniqueWords.forEach((word) => {
			const f1 = freq1.get(word) || 0;
			const f2 = freq2.get(word) || 0;
			dotProduct += f1 * f2;
			norm1 += f1 * f1;
			norm2 += f2 * f2;
		});

		const cosineSimilarity =
			dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2) || 1);

		const result = cosineSimilarity * 0.7 + keywordScore * 0.3;

		console.log("[MemoryService] Text similarity result:", {
			cosineSimilarity,
			keywordScore,
			finalScore: result,
		});

		return result;
	}

	private processText(text: string): string[] {
		const processed = text
			.toLowerCase()
			.replace(/[^\w\s]/g, "")
			.split(/\s+/)
			.filter((word) => word.length > 2);

		return processed;
	}

	private calculateConceptSimilarity(
		concepts1: string[],
		concepts2: string[],
	): number {
		if (!concepts1.length || !concepts2.length) return 0;

		// 计算概念重叠
		const intersection = concepts1.filter((c) => concepts2.includes(c));
		const union = new Set([...concepts1, ...concepts2]);

		// 基于 Jaccard 相似度
		const jaccardSim = intersection.length / union.size;

		// 考虑概念顺序和位置
		let orderScore = 0;
		if (intersection.length > 1) {
			const pos1 = intersection.map((c) => concepts1.indexOf(c));
			const pos2 = intersection.map((c) => concepts2.indexOf(c));

			// 检查相对位置是否相似
			let orderMatches = 0;
			for (let i = 0; i < pos1.length - 1; i++) {
				if (pos1[i] < pos1[i + 1] === pos2[i] < pos2[i + 1]) {
					orderMatches++;
				}
			}
			orderScore = orderMatches / (intersection.length - 1);
		}

		// 组合分数 (80% Jaccard + 20% 顺序)
		return jaccardSim * 0.8 + orderScore * 0.2;
	}

	private calculateTagSimilarity(tags1: string[], tags2: string[]): number {
		if (!tags1.length || !tags2.length) return 0;

		const intersection = tags1.filter((t) => tags2.includes(t));
		const union = new Set([...tags1, ...tags2]);

		return intersection.length / union.size;
	}

	private determineMatchReasons(
		source: TaskMemory,
		target: TaskMemory,
	): string[] {
		const reasons: string[] = [];

		// 基础��配原因
		if (source.taskContext.taskType === target.taskContext.taskType) {
			reasons.push("taskType");
		}
		if (source.taskContext.problemDomain === target.taskContext.problemDomain) {
			reasons.push("domain");
		}

		// 任务关系匹配
		if (source.taskContext.taskId === target.taskContext.taskId) {
			reasons.push("sameTask");
		}
		const hasRelatedTask = source.relationships.relatedTasks.some((taskId) =>
			target.relationships.relatedTasks.includes(taskId),
		);
		if (hasRelatedTask) {
			reasons.push("relatedTasks");
		}

		// 概念匹配
		const commonConcepts = source.relationships.concepts.filter((c) =>
			target.relationships.concepts.includes(c),
		);
		if (commonConcepts.length > 0) {
			reasons.push(`concepts:${commonConcepts.join(",")}`);
		}

		// 内容相似度
		const contentSimilarity = this.calculateEnhancedTextSimilarity(
			source.content,
			target.content,
		);
		if (contentSimilarity > 0.3) {
			reasons.push(`contentSimilarity:${contentSimilarity.toFixed(2)}`);
		}

		// 任务目标相似度
		const goalSimilarity = this.calculateEnhancedTextSimilarity(
			source.taskContext.taskGoal,
			target.taskContext.taskGoal,
		);
		if (goalSimilarity > 0.3) {
			reasons.push(`goalSimilarity:${goalSimilarity.toFixed(2)}`);
		}

		return reasons;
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

	private calculateMemoryDecay(memory: TaskMemory): number {
		const now = Date.now();
		const lastAccessed = new Date(memory.metadata?.lastAccessed!).getTime();
		const daysSinceLastAccess = (now - lastAccessed) / (1000 * 60 * 60 * 24);

		// 使用指数衰减函数
		const decayRate = 0.1; // 可调整的衰减率
		return Math.exp(-decayRate * daysSinceLastAccess);
	}

	private calculateTaskRelationSimilarity(
		a: TaskMemory,
		b: TaskMemory,
	): number {
		let score = 0;

		// 检查直接任务关系
		if (a.taskContext.taskId === b.taskContext.taskId) {
			score += 0.4; // 同一任务的记忆
		}

		// 检查相关任务重叠
		const relatedTasksA = new Set([
			a.taskContext.taskId,
			...a.relationships.relatedTasks,
		]);
		const relatedTasksB = new Set([
			b.taskContext.taskId,
			...b.relationships.relatedTasks,
		]);

		const taskIntersection = [...relatedTasksA].filter((x) =>
			relatedTasksB.has(x),
		).length;
		const taskUnion = new Set([...relatedTasksA, ...relatedTasksB]).size;
		score += 0.3 * (taskIntersection / (taskUnion || 1));

		// 检查依赖关系重叠
		const dependencyIntersection = a.relationships.dependencies.filter((dep) =>
			b.relationships.dependencies.includes(dep),
		).length;
		const dependencyUnion = new Set([
			...a.relationships.dependencies,
			...b.relationships.dependencies,
		]).size;
		score += 0.3 * (dependencyIntersection / (dependencyUnion || 1));

		return Math.min(score, 1); // 确保分数不超过1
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

			// ���别适用领域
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
		// 实现忆清理逻辑
		const now = Date.now();
		const oldMemories = Array.from(this.memories.values()).filter((memory) => {
			const age = now - new Date(memory.timestamp).getTime();
			return age > 30 * 24 * 60 * 60 * 1000; // 30天
		});

		oldMemories.forEach((memory) => {
			this.memories.delete(memory.id);
		});
	}

	/**
	 * 统一的记忆搜索接口
	 */
	async findRelevantMemories(
		input: BaseTask | ActionStep,
		options: {
			limit?: number;
			minSimilarity?: number;
			includeContent?: boolean;
			filterDomain?: boolean;
		} = {},
	): Promise<
		Array<{ memory: TaskMemory; similarity: number; reasons: string[] }>
	> {
		console.log("[MemoryService] Finding relevant memories for:", {
			inputType: this.isBaseTask(input) ? "BaseTask" : "ActionStep",
			inputId: input.id,
			options,
		});

		const searchContext = this.createSearchContext(input);
		console.log("[MemoryService] Created search context:", searchContext);

		const candidates = await this.searchWithContext(searchContext, options);
		console.log("[MemoryService] Found candidates:", {
			total: candidates.length,
			topResults: candidates.slice(0, 3).map((c) => ({
				id: c.memory.id,
				similarity: c.similarity,
				reasons: c.reasons,
			})),
		});

		const filtered = candidates.filter(
			(c) => c.similarity >= (options.minSimilarity || 0.3),
		);

		console.log("[MemoryService] After similarity filter:", {
			filtered: filtered.length,
			threshold: options.minSimilarity || 0.3,
		});

		return filtered.slice(0, options.limit || 5);
	}

	private createSearchContext(input: BaseTask | ActionStep): SearchContext {
		if (this.isBaseTask(input)) {
			return this.createTaskSearchContext(input);
		} else {
			return this.createStepSearchContext(input);
		}
	}

	private isBaseTask(input: BaseTask | ActionStep): input is BaseTask {
		return "title" in input && "description" in input;
	}

	private createTaskSearchContext(task: BaseTask): SearchContext {
		return {
			content: `${task.title}\n${task.description}`,
			goal: task.title,
			domain: task.metadata?.domain,
			concepts: task.metadata?.tags || [],
			taskId: task.id,
			relatedTasks: Object.keys(task.dependencies || {}),
			tags: task.metadata?.tags,
			type: task.type,
		};
	}

	private createStepSearchContext(step: ActionStep): SearchContext {
		return {
			content: step.content,
			goal: step.expectedOutcome,
			taskId: step.taskId,
			tools: step.tools,
			concepts: [], // 可以从content中提取关键概念
			type: step.type,
		};
	}

	private async searchWithContext(
		context: SearchContext,
		options: {
			filterDomain?: boolean;
			includeContent?: boolean;
		} = {},
	): Promise<
		Array<{ memory: TaskMemory; similarity: number; reasons: string[] }>
	> {
		console.log(
			"[MemoryService] Starting context search with options:",
			options,
		);

		let candidates = Array.from(this.memories.values());
		console.log("[MemoryService] Total memories in store:", candidates.length);

		if (options.filterDomain && context.domain) {
			candidates = candidates.filter(
				(m) => m.taskContext.problemDomain === context.domain,
			);
			console.log("[MemoryService] After domain filter:", {
				domain: context.domain,
				remaining: candidates.length,
			});
		}

		// 生成搜索上下文的嵌入
		const searchText = [
			context.content,
			context.goal,
			context.domain,
			...(context.concepts || []),
			...(context.tags || []),
		].join(" ");

		const searchEmbedding = await this.embeddingService.embedText(searchText);

		// 使用向量存储搜索
		const vectorResults = await this.vectorStore.searchVectors(
			searchEmbedding,
			20,
		);

		// 获取完整记忆并计算最终分数
		const results = await Promise.all(
			vectorResults.map(async ({ id, score }) => {
				const memory = this.memories.get(id)!;
				const reasons = this.determineMatchReasons(
					this.createSearchMemory(context),
					memory,
				);

				// 结合向量相似度和传统相似度
				const traditionalSimilarity = this.calculateEnhancedSimilarity(
					this.createSearchMemory(context),
					memory,
				);

				// 向量相似度权重更大
				const finalSimilarity = score * 0.7 + traditionalSimilarity * 0.3;

				return {
					memory,
					similarity: finalSimilarity,
					reasons,
				};
			}),
		);

		// 应用领域过滤（如果需要）
		let filteredResults = results;
		if (options.filterDomain && context.domain) {
			filteredResults = results.filter(
				(r) => r.memory.taskContext.problemDomain === context.domain,
			);
		}

		return filteredResults.sort((a, b) => b.similarity - a.similarity);
	}

	/**
	 * 针对特定场���的便捷方法
	 */
	async findContextMemories(task: BaseTask, limit = 5): Promise<TaskMemory[]> {
		const results = await this.findRelevantMemories(task, {
			limit,
			minSimilarity: 0.4,
			filterDomain: true,
		});
		return results.map((r) => r.memory);
	}

	async findStepMemories(step: ActionStep, limit = 3): Promise<TaskMemory[]> {
		const results = await this.findRelevantMemories(step, {
			limit,
			minSimilarity: 0.3,
			includeContent: true,
		});
		return results.map((r) => r.memory);
	}

	async findAnalysisMemories(task: BaseTask, limit = 5): Promise<TaskMemory[]> {
		// 针对分析场景，更关注相似目标和领域的记忆
		const results = await this.findRelevantMemories(task, {
			limit,
			minSimilarity: 0.35,
			filterDomain: true,
		});
		return results.map((r) => r.memory);
	}

	private async generateMemoryEmbedding(memory: TaskMemory): Promise<number[]> {
		const textToEmbed = [
			memory.content,
			memory.taskContext.taskGoal,
			memory.taskContext.problemDomain,
			...memory.relationships.concepts,
			...(memory.metadata?.tags || []),
		].join(" ");

		return await this.embeddingService.embedText(textToEmbed);
	}

	private createSearchMemory(context: SearchContext): TaskMemory {
		return {
			id: "search",
			type: "search",
			content: context.content,
			timestamp: new Date().toISOString(),
			taskContext: {
				taskId: context.taskId || "",
				taskType: context.type || "",
				taskGoal: context.goal || "",
				problemDomain: context.domain || "",
				toolsUsed: context.tools || [],
			},
			relationships: {
				relatedTasks: context.relatedTasks || [],
				dependencies: [],
				concepts: context.concepts || [],
			},
			metadata: {
				tags: context.tags,
			},
		};
	}
}

// 创建单例实例
export const memoryService = new MemoryServiceImpl();

// 确保在应用退出时进行清理
// if (typeof window !== "undefined") {
// 		window.addEventListener("beforeunload", () => {
// 			memoryService.dispose();
// 		});
// 	}

import { MemoryService } from "../memory/types";
import {
	ExecutionContext,
	TaskMemory,
	ExecutionReflection,
	ReflectionMetrics,
} from "./types";
import { Task } from "../tasks/types";

interface MemoryStorageOptions {
	importance?: number;
	tags?: string[];
	metadata?: Record<string, any>;
}

export class ExecutionMemoryManager {
	constructor(private memoryService: MemoryService) {}

	async storeExecutionMemory(
		reflection: ExecutionReflection,
		context: ExecutionContext,
		metrics?: ReflectionMetrics,
	): Promise<void> {
		const memory: TaskMemory = {
			id: `memory-${Date.now()}`,
			type: "reflection",
			content: this.formatReflectionContent(reflection),
			timestamp: new Date().toISOString(),
			taskContext: {
				taskId: context.task.id,
				taskGoal: context.goal,
				taskType: context.task.type,
				problemDomain: context.task.metadata?.domain || "general",
				toolsUsed: Object.keys(context.tools),
			},
			relationships: {
				relatedTasks: [context.task.id],
				dependencies: context.task.dependencies || [],
				concepts: reflection.learnings.map((l) => l.concept),
			},
			metadata: {
				importance: this.calculateImportance(reflection),
				useCount: 0,
				lastAccessed: new Date().toISOString(),
				successRate: reflection.success ? 1.0 : 0.0,
				tags: this.generateTags(reflection),
				metrics,
				reflection: {
					success: reflection.success,
					quality: reflection.quality,
					strengths: reflection.quality.strengths,
					weaknesses: reflection.quality.weaknesses,
					improvements: reflection.improvements,
					learnings: reflection.learnings,
					needsReplanning: reflection.needsReplanning,
					replanningReason: reflection.replanningReason,
				},
			},
		};

		await this.memoryService.storeMemory(memory);
		console.log("[ExecutionMemoryManager] Stored execution memory:", memory.id);
	}

	async storeStepMemory(
		step: any,
		result: any,
		context: ExecutionContext,
		options: MemoryStorageOptions = {},
	): Promise<void> {
		const memory: TaskMemory = {
			id: `step-memory-${Date.now()}`,
			type: "experience",
			content: this.formatStepContent(step, result),
			timestamp: new Date().toISOString(),
			taskContext: {
				taskId: context.task.id,
				taskGoal: context.goal,
				taskType: context.task.type,
				problemDomain: context.task.metadata?.domain || "general",
				toolsUsed: step.tools || [],
			},
			relationships: {
				relatedTasks: [context.task.id],
				dependencies: context.task.dependencies || [],
				concepts: this.extractConcepts(step, result),
			},
			metadata: {
				importance:
					options.importance || this.calculateStepImportance(step, result),
				useCount: 0,
				lastAccessed: new Date().toISOString(),
				successRate: result.success ? 1.0 : 0.0,
				tags: [...(options.tags || []), "step_execution", step.type],
				step: {
					id: step.id,
					type: step.type,
					tools: step.tools,
					duration: result.duration,
					error: result.error,
				},
				...options.metadata,
			},
		};

		await this.memoryService.storeMemory(memory);
		console.log("[ExecutionMemoryManager] Stored step memory:", memory.id);
	}

	async findRelevantMemories(
		task: Task,
		context: ExecutionContext,
		limit: number = 5,
	): Promise<TaskMemory[]> {
		try {
			const memories = await this.memoryService.findContextMemories(task);
			return this.rankAndFilterMemories(memories || [], context, limit);
		} catch (error) {
			console.error("[ExecutionMemoryManager] Error finding memories:", error);
			return [];
		}
	}

	private formatReflectionContent(reflection: ExecutionReflection): string {
		return `
Task Reflection:
${reflection.summary || ""}

Strengths:
${reflection.quality.strengths.map((s) => `- ${s}`).join("\n")}

Weaknesses:
${reflection.quality.weaknesses.map((w) => `- ${w}`).join("\n")}

Improvements:
${reflection.improvements.map((i) => `- ${i}`).join("\n")}

Key Learnings:
${reflection.learnings.map((l) => `- ${l.concept}: ${l.description}`).join("\n")}
    `.trim();
	}

	private formatStepContent(step: any, result: any): string {
		return `
Step Execution:
${step.content}

Result:
${JSON.stringify(result.output || result.error, null, 2)}

Tools Used: ${step.tools?.join(", ") || "none"}
Success: ${result.success}
    `.trim();
	}

	private calculateImportance(reflection: ExecutionReflection): number {
		let importance = 5; // 基础重要性

		// 基于质量分数调整
		importance += Math.min(3, Math.floor(reflection.quality.score / 3));

		// 基于学习点数量调整
		importance += Math.min(2, reflection.learnings.length);

		// 如果需要重新规划，提高重要性
		if (reflection.needsReplanning) {
			importance += 2;
		}

		// 确保在1-10范围内
		return Math.max(1, Math.min(10, importance));
	}

	private calculateStepImportance(step: any, result: any): number {
		let importance = 3; // 基础重要性

		// 如果步骤失败，提高重要性
		if (!result.success) {
			importance += 2;
		}

		// 如果使用了工具，提高重要性
		if (step.tools?.length) {
			importance += 1;
		}

		// 如果产生了有意义的输出，提高重要性
		if (result.output && typeof result.output === "object") {
			importance += 1;
		}

		return Math.max(1, Math.min(10, importance));
	}

	private generateTags(reflection: ExecutionReflection): string[] {
		const tags = ["reflection"];

		if (reflection.success) {
			tags.push("successful");
		} else {
			tags.push("failed");
		}

		if (reflection.needsReplanning) {
			tags.push("needs_replanning");
		}

		// 从学习点中提取关键概念作为标签
		reflection.learnings.forEach((learning) => {
			const concept = learning.concept.toLowerCase().replace(/\s+/g, "_");
			tags.push(`concept_${concept}`);
		});

		return tags;
	}

	private extractConcepts(step: any, result: any): string[] {
		const concepts = new Set<string>();

		// 从步骤内容中提取概念
		if (step.type) {
			concepts.add(step.type);
		}

		// 从工具使用中提取概念
		step.tools?.forEach((tool: string) => {
			concepts.add(`tool_${tool}`);
		});

		// 从结果中提取概念
		if (result.type) {
			concepts.add(result.type);
		}

		return Array.from(concepts);
	}

	private rankAndFilterMemories(
		memories: TaskMemory[],
		context: ExecutionContext,
		limit: number,
	): TaskMemory[] {
		return memories
			.sort((a, b) => {
				// 计算相关性分数
				const scoreA = this.calculateMemoryRelevance(a, context);
				const scoreB = this.calculateMemoryRelevance(b, context);
				return scoreB - scoreA;
			})
			.slice(0, limit);
	}

	private calculateMemoryRelevance(
		memory: TaskMemory,
		context: ExecutionContext,
	): number {
		let score = 0;

		// 基于重要性
		score += (memory.metadata?.importance || 5) * 2;

		// 基于时间衰减
		const ageInDays =
			(Date.now() - new Date(memory.timestamp).getTime()) /
			(1000 * 60 * 60 * 24);
		score -= Math.min(5, ageInDays);

		// 基于任务相关性
		if (memory.taskContext.taskId === context.task.id) {
			score += 10;
		}

		// 基于工具使用相关性
		const sharedTools = memory.taskContext.toolsUsed.filter((tool) =>
			Object.keys(context.tools).includes(tool),
		);
		score += sharedTools.length;

		// 基于成功率
		score += (memory.metadata?.successRate || 0) * 5;

		return Math.max(0, score);
	}
}

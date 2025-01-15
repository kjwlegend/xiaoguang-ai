import { LLMService } from "../llm/types";
import { MemoryService } from "../memory/types";
import { Task } from "../tasks/types";
import { Tool } from "../tools/types";
import {
	ExecutionContext,
	ExecutionAnalysis,
	ExecutionReflection,
	TaskAnalysisHistory,
	ValidationResult,
	ToolValidation,
	AnalysisStep,
	ReflectionMetrics,
	AnalysisContext,
} from "./types";
import { ANALYSIS_PROMPT, REFLECTION_PROMPT } from "./prompts";
import { parseAnalysisResponse, parseReflectionResponse } from "./parser";

export class ExecutionAnalyzer {
	constructor(
		private llmService: LLMService,
		private memoryService: MemoryService,
	) {}

	async analyze(
		task: Task,
		availableTools: Record<string, Tool>,
		context: ExecutionContext,
	): Promise<ExecutionAnalysis> {
		try {
			console.log("[ExecutionAnalyzer] Starting analysis for task:", task.id);

			// 1. 构建分析上下文
			const analysisContext = await this.buildAnalysisContext(
				task,
				availableTools,
				context,
			);

			// 2. 验证工具可用性
			const toolValidations = await this.validateTools(availableTools);

			// 3. 获取相关记忆
			const relatedMemories =
				await this.memoryService.findAnalysisMemories(task);
			console.log(
				"[ExecutionAnalyzer] Found related memories:",
				relatedMemories?.length || 0,
			);

			// 4. 构建增强的分析提示
			const enhancedPrompt = ANALYSIS_PROMPT(
				task,
				Object.values(availableTools),
				relatedMemories || [],
				context.taskAnalysisHistory,
			);

			// 5. 获取LLM分析结果
			const response = await this.llmService.chat(
				[{ role: "user", content: enhancedPrompt }],
				{ model: "gpt-4o" },
			);

			// 6. 解析和验证计划
			const analysis = parseAnalysisResponse(response.content);
			const validationResult = await this.validatePlan(
				analysis,
				toolValidations,
				analysisContext,
			);

			if (!validationResult.isValid) {
				console.warn(
					"[ExecutionAnalyzer] Plan validation warnings:",
					validationResult.warnings,
				);
				if (validationResult.errors?.length) {
					throw new Error(
						`Plan validation failed: ${validationResult.errors.join(", ")}`,
					);
				}
			}

			// 7. 优化计划
			const optimizedPlan = await this.optimizePlan(
				validationResult.modifiedPlan || analysis.plan,
				analysisContext,
			);

			return {
				plan: optimizedPlan,
				taskAnalysisHistory: this.updateAnalysisHistory(
					context.taskAnalysisHistory,
					optimizedPlan,
					task,
				),
			};
		} catch (error) {
			console.error("[ExecutionAnalyzer] Analysis failed:", error);
			throw new Error(
				`Analysis failed: ${error instanceof Error ? error.message : String(error)}`,
			);
		}
	}

	async reflect(task: Task, results: any[]): Promise<ExecutionReflection> {
		try {
			console.log("[ExecutionAnalyzer] Starting reflection for task:", task.id);

			// 1. 收集执行指标
			const metrics = this.collectReflectionMetrics(task, results);

			// 2. 生成增强的反思提示
			const reflectionPrompt = this.buildReflectionPrompt(
				task,
				results,
				metrics,
			);

			// 3. 获取LLM反思结果
			const response = await this.llmService.chat(
				[{ role: "user", content: reflectionPrompt }],
				{ model: "gpt-4o-mini" },
			);

			// 4. 解析反思结果
			const reflection = parseReflectionResponse(response.content);

			// 5. 增强反思结果
			const enhancedReflection = this.enhanceReflection(
				reflection,
				task,
				results,
				metrics,
			);

			// 6. 存储反思结果
			await this.storeReflectionResults(task, enhancedReflection, metrics);

			return enhancedReflection;
		} catch (error) {
			console.error("[ExecutionAnalyzer] Reflection failed:", error);
			return this.generateFallbackReflection(error);
		}
	}

	private async buildAnalysisContext(
		task: Task,
		availableTools: Record<string, Tool>,
		context: ExecutionContext,
	): Promise<AnalysisContext> {
		return {
			task,
			availableTools,
			previousAnalyses: await this.getPreviousAnalyses(task),
			constraints: {
				maxSteps: 10,
				timeLimit: 3600000, // 1 hour
				resourceLimits: {
					maxMemoryAccess: 100,
					maxToolCalls: 50,
				},
			},
			preferences: {
				toolPreferences: Object.keys(availableTools),
				strategyPreferences: ["efficient", "reliable", "safe"],
				optimizationGoals: ["accuracy", "speed", "resource-efficiency"],
			},
		};
	}

	private async validateTools(
		tools: Record<string, Tool>,
	): Promise<ToolValidation[]> {
		return Promise.all(
			Object.entries(tools).map(async ([id, tool]) => {
				try {
					const capabilities = (await tool.getCapabilities?.()) || [];
					return {
						toolId: id,
						isAvailable: true,
						capabilities,
						constraints: tool.constraints || {},
						alternatives: tool.alternatives || [],
					};
				} catch (error) {
					console.warn(
						`[ExecutionAnalyzer] Tool validation failed for ${id}:`,
						error,
					);
					return {
						toolId: id,
						isAvailable: false,
						capabilities: [],
						constraints: {},
					};
				}
			}),
		);
	}

	private async validatePlan(
		analysis: { plan: AnalysisStep[] },
		toolValidations: ToolValidation[],
		context: AnalysisContext,
	): Promise<ValidationResult> {
		const errors: string[] = [];
		const warnings: string[] = [];
		const suggestions: string[] = [];

		// 验证步骤数量
		if (analysis.plan.length > context.constraints?.maxSteps!) {
			errors.push(
				`Plan exceeds maximum step limit of ${context.constraints?.maxSteps}`,
			);
		}

		// 验证工具可用性和依赖关系
		const validatedSteps = analysis.plan.map((step) => {
			const stepTools = step.tools || [];
			const invalidTools = stepTools.filter(
				(toolId) =>
					!toolValidations.find((v) => v.toolId === toolId && v.isAvailable),
			);

			if (invalidTools.length) {
				warnings.push(
					`Step ${step.id} uses unavailable tools: ${invalidTools.join(", ")}`,
				);
				// 提供工具替代建议
				const alternatives = this.findToolAlternatives(
					invalidTools,
					toolValidations,
				);
				if (alternatives.length) {
					suggestions.push(
						`Consider using alternative tools: ${alternatives.join(", ")}`,
					);
				}
			}

			return {
				...step,
				tools: stepTools.filter((toolId) =>
					toolValidations.find((v) => v.toolId === toolId && v.isAvailable),
				),
			};
		});

		return {
			isValid: errors.length === 0,
			errors,
			warnings,
			suggestions,
			modifiedPlan: validatedSteps,
		};
	}

	private findToolAlternatives(
		invalidTools: string[],
		validations: ToolValidation[],
	): string[] {
		const alternatives = new Set<string>();
		invalidTools.forEach((toolId) => {
			const validation = validations.find((v) => v.toolId === toolId);
			validation?.alternatives?.forEach((alt) => alternatives.add(alt));
		});
		return Array.from(alternatives);
	}

	private async optimizePlan(
		steps: AnalysisStep[],
		context: AnalysisContext,
	): Promise<AnalysisStep[]> {
		// 实现计划优化逻辑
		return steps.map((step) => ({
			...step,
			metadata: {
				...step.metadata,
				priority: this.calculateStepPriority(step, context),
			},
		}));
	}

	private calculateStepPriority(
		step: AnalysisStep,
		context: AnalysisContext,
	): number {
		let priority = 5; // 基础优先级

		// 基于依赖关系调整优先级
		if (step.metadata?.dependencies?.length === 0) {
			priority += 2; // 无依赖的步骤优先级更高
		}

		// 基于工具偏好调整优先级
		const preferredTools = context.preferences?.toolPreferences || [];
		if (step.tools?.some((tool) => preferredTools.includes(tool))) {
			priority += 1;
		}

		return Math.min(10, Math.max(1, priority));
	}

	private collectReflectionMetrics(
		task: Task,
		results: any[],
	): ReflectionMetrics {
		const startTime = task.executionContext?.startTime || 0;
		const endTime = task.executionContext?.endTime || Date.now();

		return {
			executionTime: endTime - startTime,
			stepCount: results.length,
			successRate: results.filter((r) => r.success).length / results.length,
			toolUtilization: this.calculateToolUtilization(results),
			memoryUtilization: {
				accessed: task.executionContext?.memoryAccessed?.length || 0,
				created: results.filter((r) => r.type === "memory").length,
				utilized: results.filter((r) => r.usedMemory).length,
			},
		};
	}

	private calculateToolUtilization(
		results: any[],
	): ReflectionMetrics["toolUtilization"] {
		const toolStats = new Map<string, { uses: number; successes: number }>();

		results.forEach((result) => {
			if (result.toolUsed) {
				const stats = toolStats.get(result.toolUsed) || {
					uses: 0,
					successes: 0,
				};
				stats.uses++;
				if (result.success) stats.successes++;
				toolStats.set(result.toolUsed, stats);
			}
		});

		return Array.from(toolStats.entries()).map(([toolId, stats]) => ({
			toolId,
			useCount: stats.uses,
			successRate: stats.successes / stats.uses,
		}));
	}

	private generateFallbackReflection(error: unknown): ExecutionReflection {
		return {
			success: false,
			quality: {
				score: 0,
				strengths: [],
				weaknesses: ["Reflection generation failed"],
			},
			improvements: ["System was unable to generate proper reflection"],
			learnings: [],
			needsReplanning: true,
			replanningReason: error instanceof Error ? error.message : String(error),
		};
	}
}

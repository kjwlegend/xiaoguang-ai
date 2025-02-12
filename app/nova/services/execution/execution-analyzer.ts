import { LLMService } from "@/app/services/llm/types";
import { ModelType } from "@/app/services/llm/types";
import { MemoryService } from "../memory/types";
import { Task } from "../tasks/types";
import { Tool } from "../tools/types";
import {
	ExecutionContext,
	ExecutionAnalysis,
	ReflectionResult,
	ExecutionStep,
} from "./types";

import { ANALYSIS_PROMPT, REFLECTION_PROMPT } from "./prompts";
import { parseAnalysisResponse, parseReflectionResponse } from "./parser";
import { BaseTask } from "../tasks/types";
import { ModelPreference, ServiceManager } from "../service-manager";
import { ExecutionContextManager } from "./execution-context";

export class ExecutionAnalyzer {
	constructor(
		private llmService: LLMService,
		private memoryService: MemoryService,
		private contextManager: ExecutionContextManager,
	) {}

	get planningModel(): ModelType {
		return ServiceManager.modelPreference.planningModel;
	}

	async analyze(
		task: Task,
		availableTools: Record<string, Tool>,
		context: ExecutionContext,
	): Promise<ExecutionAnalysis> {
		try {
			console.log("[ExecutionAnalyzer] Starting analysis for task:", task.id);

			// 1. 构建分析上下文
			const preferences = {
				toolPreferences: Object.keys(availableTools),
				strategyPreferences: ["efficient", "reliable", "safe"],
				optimizationGoals: ["accuracy", "speed", "resource-efficiency"],
			};

			// 3. 获取相关记忆
			const relatedMemories = await this.memoryService.findAnalysisMemories(
				task as BaseTask,
			);
			console.log(
				"[ExecutionAnalyzer] Found related memories:",
				relatedMemories?.length || 0,
			);

			// 4. 构建增强的分析提示
			const enhancedPrompt = ANALYSIS_PROMPT(
				task,
				Object.values(availableTools),
				relatedMemories || [],
				context,
			);

			// 5. 获取LLM分析结果
			const response = await this.llmService.chat(
				[{ role: "user", content: enhancedPrompt }],
				{ model: this.planningModel },
			);

			// 6. 解析和验证计划
			const analysis = parseAnalysisResponse(response.content);

			// 7. 优化计划
			// TODO: 后续采用一轮迭代优化

			// 更新任务分析结果到上下文
			await this.contextManager.updateTaskExecution(task.id, {
				analysis: {
					timestamp: Date.now(),
					plan: analysis.plan,
				},
			});

			return {
				plan: analysis.plan as ExecutionStep[],
			};
		} catch (error) {
			console.error("[ExecutionAnalyzer] Analysis failed:", error);
			throw new Error(
				`Analysis failed: ${error instanceof Error ? error.message : String(error)}`,
			);
		}
	}

	async reflect(task: Task, results: any[]): Promise<ReflectionResult> {
		try {
			console.log("[ExecutionAnalyzer] Starting reflection for task:", task.id);

			// 2. 生成增强的反思提示
			const reflectionPrompt = REFLECTION_PROMPT(task, results);

			// 3. 获取LLM反思结果
			const response = await this.llmService.chat(
				[{ role: "user", content: reflectionPrompt }],
				{ model: this.planningModel },
			);

			// 4. 解析反思结果
			const reflection = parseReflectionResponse(response.content);

			// 保存反思结果到上下文
			const context = await this.contextManager.getContext();
			if (context) {
				await this.contextManager.updateTaskExecution(task.id, {
					reflection: {
						timestamp: Date.now(),
						result: reflection,
					},
				});
			}

			return reflection;
		} catch (error) {
			console.error("[ExecutionAnalyzer] Reflection failed:", error);
			return this.generateFallbackReflection(error);
		}
	}

	private generateFallbackReflection(error: unknown): ReflectionResult {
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

import type { PlanningContext, PlanningTask } from "../types";
import type { PlanningResult } from "../types";
import type { LLMService, ModelType } from "@/app/services/llm/types";
import { PlanGenerationError } from "../errors";
import {
	validatePlanningContext,
	validatePlanningResult,
} from "../utils/validation";
import { EVENTS } from "../constants";
import { EventEmitter } from "events";
import { IdGenerator } from "../utils/id-generator";
import { ModelPreference } from "../../service-manager";
import { ServiceManager } from "../../service-manager";
export interface IPlanGenerator {
	generatePlan(context: PlanningContext): Promise<PlanningResult>;
	refinePlan(plan: PlanningResult): Promise<PlanningResult>;
}

export class PlanGenerator extends EventEmitter implements IPlanGenerator {
	constructor(private llmService: LLMService) {
		super();
	}

	get planningModel(): ModelType {
		return ServiceManager.modelPreference.planningModel;
	}

	async generatePlan(context: PlanningContext): Promise<PlanningResult> {
		try {
			// 验证上下文
			validatePlanningContext(context);

			// 确保项目 ID
			if (!context.projectId) {
				context.projectId = IdGenerator.generateProjectId();
			}

			// 发出开始事件
			this.emit(EVENTS.PLAN.STARTED, {
				planId: IdGenerator.generatePlanId(),
				context,
			});

			// 生成初始计划
			const initialPlan = await this.generateInitialPlan(context);

			console.log("initialPlan", initialPlan);

			// 验证计划
			validatePlanningResult(initialPlan);

			// // 优化计划
			// const finalPlan = await this.optimizePlan(initialPlan, context);

			// console.log("finalPlan", finalPlan);

			// 发出完成事件
			this.emit(EVENTS.PLAN.COMPLETED, initialPlan);

			return initialPlan;
		} catch (error) {
			const planError = new PlanGenerationError(
				"Failed to generate plan" +
					(error instanceof Error ? error.message : ""),
				error instanceof Error ? error : undefined,
			);
			this.emit(EVENTS.PLAN.FAILED, { error: planError, context });
			throw planError;
		}
	}

	async refinePlan(plan: PlanningResult): Promise<PlanningResult> {
		try {
			// 分析当前计划
			const analysis = await this.analyzePlan(plan);

			// 根据分析结果优化计划
			const refinedPlan = await this.optimizePlan(plan, analysis);

			// 验证优化后的计划
			validatePlanningResult(refinedPlan);

			return refinedPlan;
		} catch (error) {
			throw new PlanGenerationError(
				"Failed to refine plan",
				error instanceof Error ? error : undefined,
			);
		}
	}

	private async generateInitialPlan(
		context: PlanningContext,
	): Promise<PlanningResult> {
		// 构建 LLM 提示
		const prompt = this.buildGenerationPrompt(context);

		// 调用 LLM 生成计划
		const response = await this.llmService.chat(
			[{ role: "user", content: prompt }],
			{ model: this.planningModel },
		);

		const parsedResponse = this.parsePlanResponse(response.content);

		// console.log("parsedResponse", parsedResponse);
		// 解析响应
		return parsedResponse;
	}

	private async analyzePlan(plan: PlanningResult): Promise<any> {
		// 构建分析提示
		const prompt = this.buildAnalysisPrompt(plan);

		// 调用 LLM 分析计划
		const response = await this.llmService.chat(
			[{ role: "user", content: prompt }],
			{
				model: this.planningModel,
			},
		);

		// 解析分析结果
		return this.parseAnalysisResponse(response.content);
	}

	private async optimizePlan(
		plan: PlanningResult,
		context: PlanningContext | any,
	): Promise<PlanningResult> {
		// 构建优化提示
		const prompt = this.buildOptimizationPrompt(plan, context);

		// 调用 LLM 优化计划
		const response = await this.llmService.chat(
			[{ role: "user", content: prompt }],
			{
				model: this.planningModel,
			},
		);

		// 解析优化结果
		return this.parsePlanResponse(response.content);
	}

	private buildGenerationPrompt(context: PlanningContext): string {
		return `
      Goal: ${context.goal}
      ${context.constraints ? `Constraints: ${JSON.stringify(context.constraints, null, 2)}` : ""}
      
      Generate a high-level strategic plan to achieve this goal. The plan should:
      1. Break down the goal into major logical phases or domains
      2. Define core tasks that represent significant milestones
      3. Keep dependencies flexible and minimal
      4. Consider the given constraints

      Important Planning Guidelines:
      1. Focus on major milestones rather than detailed steps
      2. Group related work into cohesive units
      3. Maintain loose coupling between tasks
      4. Each task should represent a meaningful unit of work (2-3 days)
      5. Avoid over-specifying dependencies - only include critical path dependencies
      
      Task Organization Rules:
      1. Prefer 3-7 tasks per group
      2. Group tasks by domain or phase, not by timeline
      3. Tasks within a group can be executed with some flexibility
      4. Dependencies should only be specified for truly blocking relationships

      Formatting Rules:
      1. Task IDs: Start from 01, increment sequentially
      2. Group IDs: Start from 01, increment sequentially
      3. Task Summary: Concise, under 10 words, suitable as filename (no spaces)
      4. Task Status: Always set as "created"
      
      Task Description Guidelines:
      1. Focus on "what" needs to be done, not "how"
      2. Include success criteria
      3. Keep descriptions high-level but clear
      4. Avoid implementation details

      Respond in the following JSON format:
      {
        "taskGroups": [
          {
            "id": "string",
            "title": "string",
            "tasks": [
              {
                "id": "string",
                "title": "string",
                "description": "string",
                "type": "task",
                "status": "created",
                "dependencies": ["string"],
                "metadata": {}
              }
            ]
          }
        ],
        "taskSummary": "string"
      }

      Remember: The goal is to create a robust, flexible plan that can adapt to changes and challenges during execution.
      Each task will be further broken down during execution phase.
    `;
	}

	private buildAnalysisPrompt(plan: PlanningResult): string {
		return `
      Analyze the following plan for potential issues:
      ${JSON.stringify(plan, null, 2)}
      
      Consider:
      1. Task dependencies completeness
      2. Task ordering logic
      3. Resource allocation
      4. Potential bottlenecks
      5. Risk factors
      
      Provide analysis in JSON format.
    `;
	}

	private buildOptimizationPrompt(
		plan: PlanningResult,
		context: PlanningContext | any,
	): string {
		return `
      Optimize the following plan:
      ${JSON.stringify(plan, null, 2)}
      
      Context:
      ${JSON.stringify(context, null, 2)}
      
      Optimize for:
      1. Efficiency
      2. Resource utilization
      3. Risk mitigation
      4. Parallel execution opportunities
      
      Respond with the optimized plan in the same JSON format.
    `;
	}

	private parsePlanResponse(content: string): PlanningResult {
		try {
			// 预处理 LLM 返回的内容
			const jsonContent = this.extractJsonFromLLMResponse(content);
			const plan = JSON.parse(jsonContent);

			// 验证必要字段
			if (!plan.taskGroups || !Array.isArray(plan.taskGroups)) {
				throw new Error("Invalid plan format: missing or invalid taskGroups");
			}

			if (!plan.taskSummary) {
				throw new Error("Invalid plan format: missing taskSummary");
			}

			return plan;
		} catch (error) {
			throw new PlanGenerationError(
				"Failed to parse LLM response",
				error instanceof Error ? error : undefined,
			);
		}
	}

	private parseAnalysisResponse(content: string): any {
		try {
			const jsonContent = this.extractJsonFromLLMResponse(content);
			return JSON.parse(jsonContent);
		} catch (error) {
			throw new PlanGenerationError(
				"Failed to parse analysis response",
				error instanceof Error ? error : undefined,
			);
		}
	}

	private extractJsonFromLLMResponse(content: string): string {
		try {
			// 移除可能的 markdown 代码块标记
			const jsonMatch = content.match(/```(?:json)?\s*({[\s\S]*?})\s*```/);
			if (jsonMatch && jsonMatch[1]) {
				return jsonMatch[1];
			}

			// 如果没有代码块标记，尝试直接解析
			const possibleJson = content.trim();
			if (possibleJson.startsWith("{") && possibleJson.endsWith("}")) {
				return possibleJson;
			}

			throw new Error("Could not find valid JSON in LLM response");
		} catch (error) {
			console.error("[PlanGenerator] JSON extraction failed:", error);
			throw error;
		}
	}

	// 计算一个plan 中一共有多少个task
	countTasks(plan: PlanningResult): number {
		return plan.taskGroups.reduce((acc, group) => acc + group.tasks.length, 0);
	}
}

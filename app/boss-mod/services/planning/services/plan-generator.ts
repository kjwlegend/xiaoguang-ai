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

export interface IPlanGenerator {
	generatePlan(context: PlanningContext): Promise<PlanningResult>;
	refinePlan(plan: PlanningResult): Promise<PlanningResult>;
}

export class PlanGenerator extends EventEmitter implements IPlanGenerator {
	constructor(private llmService: LLMService) {
		super();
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
				planId: IdGenerator.generateTaskId("plan"),
				context,
			});

			// 生成初始计划
			const initialPlan = await this.generateInitialPlan(context);

			// 验证计划
			validatePlanningResult(initialPlan);

			// 优化计划
			const finalPlan = await this.optimizePlan(initialPlan, context);

			// 发出完成事件
			this.emit(EVENTS.PLAN.COMPLETED, finalPlan);

			return finalPlan;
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
			{ model: context.model as ModelType },
		);

		// 解析响应
		return this.parsePlanResponse(response.content);
	}

	private async analyzePlan(plan: PlanningResult): Promise<any> {
		// 构建分析提示
		const prompt = this.buildAnalysisPrompt(plan);

		// 调用 LLM 分析计划
		const response = await this.llmService.chat(
			[{ role: "user", content: prompt }],
			{
				model: "gpt-4o", // 使用高级模型进行分析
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
				model: "gpt-4o",
			},
		);

		// 解析优化结果
		return this.parsePlanResponse(response.content);
	}

	private buildGenerationPrompt(context: PlanningContext): string {
		return `
      Goal: ${context.goal}
      ${context.constraints ? `Constraints: ${JSON.stringify(context.constraints, null, 2)}` : ""}
      
      Generate a detailed plan to achieve this goal. The plan should:
      1. Break down the goal into logical task groups
      2. Define specific tasks within each group
      3. Establish dependencies between tasks
      4. Consider the given constraints

      Important rules:
      1. For simple tasks (estimated < 1 day), use a single task group
      2. Only split into multiple groups when tasks have clearly different technical domains or execution phases
      3. Prioritize simple task structure
      
      Task ID rules:
      1. Task IDs must be unique strings
      2. Task IDs must start from 01 and increment sequentially
      
      Group ID rules:
      1. Group IDs must be unique strings
      2. Group IDs must start from 01 and increment sequentially
      
      Task Summary rules:
      1. Keep summaries concise, under 10 words
      2. Avoid special symbols
      3. Use as filename, avoid spaces and keep minimal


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
                "dependencies": ["string"],
                "metadata": {}
              }
            ]
          },
            {
            "id": "string",
            "title": "string",
            "tasks": [
              {
                "id": "string",
                "title": "string",
                "description": "string",
                "type": "task",
                "dependencies": ["string"],
                "metadata": {}
              }
            ]
          }
        ]
		  "taskSummary": "string",
      }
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
			const plan = JSON.parse(content);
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
			return JSON.parse(content);
		} catch (error) {
			throw new PlanGenerationError(
				"Failed to parse analysis response",
				error instanceof Error ? error : undefined,
			);
		}
	}
}

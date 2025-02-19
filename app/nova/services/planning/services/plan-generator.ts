import type { PlanningContext, PlanningTask } from "../types";
import type { PlanningResult } from "../types";
import { LLMService } from "@/app/services/llm/types";
import { ModelType } from "@/app/services/llm/types";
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
import { createAutomatedWorkflow } from "@/app/services/api/chats";
import { BaseService } from "../../base-service";
export interface IPlanGenerator {
	generatePlan(context: PlanningContext): Promise<PlanningResult>;
}

export class PlanGenerator extends BaseService implements IPlanGenerator {
	constructor(
		serviceManager: ServiceManager,
		private llmService: LLMService,
	) {
		super(serviceManager);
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

	async generateInitialPlan(
		context: PlanningContext,
		onAnalysisChunk?: (chunk: string) => void,
	): Promise<PlanningResult> {
		// 第一步：获取分析结果（普通文本格式）
		const analysisPrompt = this.buildAnalysisPrompt(context);
		let analysis = "";
		let reasoning = "";

		for await (const chunk of this.llmService.stream(
			[{ role: "user", content: analysisPrompt }],
			{ model: this.planningModel },
		)) {
			// 如果有推理内容，先添加推理
			if (chunk.reasoning_content) {
				reasoning += chunk.reasoning_content;
				// 可以选择是否要将推理内容也传递给回调
				onAnalysisChunk?.(`${chunk.reasoning_content}`);
			}

			// 添加主要内容
			if (chunk.content) {
				analysis += chunk.content;
				onAnalysisChunk?.(chunk.content);
			}
		}

		// 如果有推理内容，可以将其添加到最终分析中
		const finalAnalysis = reasoning
			? `Reasoning:\n${reasoning}\n\nAnalysis:\n${analysis}`
			: analysis;

		console.log("Final analysis:", finalAnalysis);

		// 第二步：基于分析生成具体任务
		const taskGenerationPrompt = this.buildTaskGenerationPrompt(
			context,
			finalAnalysis,
		);
		const taskResponse = await this.llmService.chat(
			[{ role: "user", content: taskGenerationPrompt }],
			{ model: this.planningModel },
		);

		const tasks = this.parsePlanResponse(taskResponse.content);

		// 请求服务端
		const res = await createAutomatedWorkflow({
			user: this.serviceManager.user.id,
			model_name: this.planningModel,
			type: "plan",
			query: context.goal + "\n" + JSON.stringify(context.constraints, null, 2),
			response: finalAnalysis + "\n" + JSON.stringify(tasks, null, 2),
		});

		console.log("res", res);

		if (res.code === 200) {
			// 获取sessionid 并更新状态
			const sessionId = res.data.session_id;
			this.serviceManager.setSessionId(sessionId);
		}

		// 合并结果
		return tasks;
	}

	private buildAnalysisPrompt(context: PlanningContext): string {
		return `
        Goal: ${context.goal}
        ${context.constraints ? `Constraints: ${JSON.stringify(context.constraints, null, 2)}` : ""}
        
        Let's approach this step-by-step:

        1. Intent Analysis
        - What is the underlying motivation behind this goal?
        - What are the unstated needs or expectations?
        - What broader outcomes might the user be seeking?
        - Are there any implicit quality or performance requirements?

        2. Initial Understanding
        - What is the core problem we're trying to solve?
        - What would success look like?
        - How does this align with the identified intent?

        3. Key Components
        - What are the main parts or areas of work?
        - How do these parts connect with each other?
        - Which components are most critical to the user's intent?

        4. Challenges and Solutions
        - What are the main challenges we might face?
        - How can we address these challenges?
        - What hidden complexities might emerge?

        5. Implementation Strategy
        - What's the most logical order of work?
        - Where can we work in parallel?
        - What are the critical dependencies?
        - How can we best deliver value aligned with the user's intent?

        6. Success Criteria
        - How will we measure progress?
        - What are the key milestones?
        - How will we know we've met both explicit and implicit requirements?

        Think through each step carefully and explain your reasoning. Focus on practical insights that will help in creating actionable tasks while ensuring alignment with deeper user needs.
        
        Respond in clear, natural language with your analysis of each point above, output language should match the language in constraints.
    `;
	}

	private buildTaskGenerationPrompt(
		context: PlanningContext,
		analysis: string,
	): string {
		return `
        Goal: ${context.goal}
        ${context.constraints ? `Constraints: ${JSON.stringify(context.constraints, null, 2)}` : ""}
        
        Previous Analysis:
        ${analysis}

        Based on the above analysis, please generate a concrete task plan. 
        Ensure the plan reflects the insights from the analysis, particularly:
        - The identified domains and their relationships
        - Risk mitigation strategies
        - Critical path considerations
        - Organizational structure recommendations

        Task Organization Rules:
        1. Prefer 1-3 tasks per group
        2. Group tasks by domain or phase
        3. Tasks within a group can be executed with some flexibility
        4. Dependencies should only be specified for truly blocking relationships

        Formatting Rules:
        1. Task IDs: Start from 01, increment sequentially
        2. Group IDs: Start from 01, increment sequentially
        3. Task Summary: Concise, under 10 words, suitable as filename
        4. Task Status: Always set as "created"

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

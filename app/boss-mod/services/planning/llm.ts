import type { BaseTask, PlanningResult, TaskPriority } from "../../types";
import type { ModelType } from "../../components/agent-control/AgentControlPanel";
import { generatePrompt } from "./prompts";
import { parseResponse } from "./parser";
import { validatePlan } from "./validator";
import { PlanValidationError } from "./errors";
import { LLMService } from "@/app/services/llm/types";
import { PlanningContext } from "./index";
// 定义本地使用的类型

export interface Task extends BaseTask {
	groupId: string;
	subTasks?: Task[];
}

export async function generatePlan(
	context: PlanningContext,
	llmService: LLMService,
): Promise<PlanningResult> {
	// 1. 生成规划提示
	const prompt = generatePlanningPrompt(context);

	// 2. 调用模型
	const response = await llmService.chat(
		[
			{
				role: "system",
				content: prompt,
			},
		],
		{
			model: "gpt-4o-mini",
		},
	);
	const content = response.content;

	// 3. 解析响应
	try {
		console.log("[LLM] Received response:", content);
		const rawPlan = parseResponse(content);

		// 4. 验证计划
		const validationResults = await validatePlan(rawPlan);

		if (!validationResults.isValid) {
			throw new PlanValidationError("Invalid plan", validationResults.errors);
		}

		// 5. 优化计划
		return rawPlan;
	} catch (parseError) {
		console.error("[LLM] First parse attempt failed:", parseError);

		// 尝试修复和重试
		const cleanedResponse = await retryParsing(content, llmService);
		console.log("[LLM] Retrying with cleaned response:", cleanedResponse);

		const rawPlan = parseResponse(cleanedResponse);
		const validationResults = await validatePlan(rawPlan);

		if (!validationResults.isValid) {
			throw new PlanValidationError("Invalid plan", validationResults.errors);
		}

		return rawPlan;
	}
}

async function retryParsing(
	response: string,
	llmService: LLMService,
): Promise<string> {
	const cleaningPrompt = `
		Please fix the following JSON to make it valid. The JSON should contain taskGroups array, and each taskGroup should have id, title, and tasks array. Each task should have id, title, and dependencies array. Only return the fixed JSON, no explanations:
		${response}
	`;

	const cleanedResponse = await llmService.chat(
		[
			{
				role: "system",
				content: cleaningPrompt,
			},
		],
		{
			model: "gpt-4o",
			temperature: 0.1,
		},
	);

	return cleanedResponse.content;
}

function generatePlanningPrompt(context: PlanningContext): string {
	return generatePrompt({
		goal: context.goal,
		context: getContextDescription(context),
		constraints: getConstraintsDescription(context.constraints),
		examples: [] as string[], // 暂不使用示例
	});
}

function getContextDescription(context: PlanningContext): string {
	const parts = [];
	parts.push(`任务复杂限制: 最多 5 个任务`);

	if (context.constraints?.background) {
		parts.push(`背景信息: ${context.constraints.background}`);
	}
	if (context.constraints?.language) {
		parts.push(`输出语言限制: ${context.constraints.language}`);
	}

	if (context.constraints?.audience) {
		parts.push(`目标受众: ${context.constraints.audience}`);
	}

	return parts.join("\n");
}

function getConstraintsDescription(
	constraints?: PlanningContext["constraints"],
): string[] {
	const descriptions: string[] = [];

	if (!constraints) return descriptions;

	if (constraints.language) {
		descriptions.push(`使用语言: ${constraints.language}`);
	}

	if (constraints.style) {
		descriptions.push(`风格要求: ${constraints.style}`);
	}

	return descriptions;
}

// 辅助函数：添加元数据
export function addMetadata(
	plan: PlanningResult,
	context: PlanningContext,
	startTime: number,
): PlanningResult {
	const { modelUsed, planningDuration, ...metadata } = {
		modelUsed: context.model,
		planningDuration: Date.now() - startTime,
		...plan.metadata,
	};

	return {
		...plan,
		metadata: {
			complexity: metadata.complexity,
			dependencies: metadata.dependencies,
		},
	};
}

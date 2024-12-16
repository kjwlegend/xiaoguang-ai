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
		return optimizePlan(rawPlan);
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

		return optimizePlan(rawPlan);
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

	if (context.constraints?.audience) {
		parts.push(`目标受众: ${context.constraints.audience}`);
	}

	return parts.join("\n");
}

function getPriorityDescription(priority: number): string {
	switch (priority) {
		case 1:
			return "低优先级 - 可以稍后处理";
		case 2:
			return "普通优先级 - 按计划处理";
		case 3:
			return "高优先级 - 需要优先处理";
		case 4:
			return "紧急 - 需要立即处理";
		case 5:
			return "最高优先级 - 需要立即停下其他工作处理";
		default:
			return `优先级 ${priority}`;
	}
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

function optimizePlan(plan: PlanningResult): PlanningResult {
	const orderedGroups = optimizeTaskOrder(plan.taskGroups);
	const prioritizedGroups = adjustTaskPriorities(orderedGroups);

	return {
		...plan,
		taskGroups: prioritizedGroups.map((group) => ({
			id: group.id,
			title: group.title,
			tasks: group.tasks.map((task) => ({
				...task,
				priority: task.priority as TaskPriority,
			})),
		})),
	};
}

function optimizeTaskOrder(taskGroups: PlanningResult["taskGroups"]) {
	// 基于依赖关系优化任务顺序
	return taskGroups.map((group) => ({
		...group,
		tasks: sortTasksByDependencies(group.tasks),
	}));
}

function sortTasksByDependencies(tasks: Task[]): Task[] {
	// 使用拓扑排序处理任务依赖
	const graph = new Map<string, Set<string>>();
	const inDegree = new Map<string, number>();

	// 初始化图和入度
	tasks.forEach((task) => {
		graph.set(task.id, new Set());
		inDegree.set(task.id, 0);
	});

	// 构建图
	tasks.forEach((task) => {
		task.dependencies.forEach((depId) => {
			graph.get(depId)?.add(task.id);
			inDegree.set(task.id, (inDegree.get(task.id) || 0) + 1);
		});
	});

	// 拓扑排序
	const sorted: Task[] = [];
	const queue = tasks.filter((task) => !inDegree.get(task.id));

	while (queue.length) {
		const task = queue.shift()!;
		sorted.push(task);

		graph.get(task.id)?.forEach((nextId) => {
			const newInDegree = (inDegree.get(nextId) || 0) - 1;
			inDegree.set(nextId, newInDegree);
			if (newInDegree === 0) {
				queue.push(tasks.find((t) => t.id === nextId)!);
			}
		});
	}

	// 如果存在循环依赖，使用原始顺序
	return sorted.length === tasks.length ? sorted : tasks;
}

function adjustTaskPriorities(taskGroups: PlanningResult["taskGroups"]) {
	return taskGroups.map((group) => ({
		...group,
		tasks: group.tasks.map((task, index) => ({
			...task,
			priority: calculateTaskPriority(task, index, group.tasks.length),
		})),
	}));
}

function calculateTaskPriority(
	task: Task,
	index: number,
	totalTasks: number,
): number {
	// 基础优先级
	let priority = task.priority;

	// 考虑位置因素（靠前的任务优先级略高）
	priority += (totalTasks - index) * 0.1;

	// 考虑依赖数量（依赖多的任务优先级略高）
	priority += task.dependencies.length * 0.2;

	// 确保优先级在有效范围内 (1-5)
	return Math.min(5, Math.max(1, Math.round(priority)));
}

// 辅助函数：检查是否存在严重问题
export function hasSeriousIssues(reflection: {
	issues: Array<{ severity: string }>;
}): boolean {
	return reflection.issues.some((issue) => issue.severity === "high");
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
			priority: metadata.priority,
		},
	};
}

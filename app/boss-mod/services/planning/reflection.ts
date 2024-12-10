import { LLMService } from "@/app/services/llm/types";
import { type PlanningResult, type TaskGroup, type Task } from "./types";

interface ReflectionResult {
	issues: PlanningIssue[];
	suggestions: PlanningImprovement[];
	confidence: number; // 0-1
}

interface PlanningIssue {
	type: "dependency" | "estimation" | "coverage" | "complexity";
	severity: "low" | "medium" | "high";
	description: string;
	relatedTasks?: string[]; // task ids
}

interface PlanningImprovement {
	type: "split" | "merge" | "reorder" | "reestimate";
	description: string;
	tasks: string[]; // affected task ids
	suggestion: string;
}

export class ReflectionService {
	private llmService: LLMService;

	constructor(llmService: LLMService) {
		this.llmService = llmService;
	}

	async reflect(plan: PlanningResult): Promise<ReflectionResult> {
		// 1. 生成反思提示
		const prompt = this.generateReflectionPrompt(plan);

		// 2. 获取反思结果
		const response = await this.llmService.chat([
			{
				role: "system",
				content: prompt,
			},
		]);

		// 3. 解析反思结果
		return this.parseReflectionResponse(response.content);
	}

	async refine(
		plan: PlanningResult,
		reflection: ReflectionResult,
	): Promise<PlanningResult> {
		// 1. 应用先级改进建议
		const refinedPlan = await this.applyImprovements(plan, reflection);

		// 2. 验证改进后的计划
		const validationResult = await this.validateRefinements(refinedPlan);

		// 3. 如果验证失败，回滚到原计划
		if (!validationResult.isValid) {
			return plan;
		}

		return refinedPlan;
	}

	private generateReflectionPrompt(plan: PlanningResult): string {
		return `作为一个专业的技术规划评审，请对以下项目计划进行深入分析和反思：

计划内容：
${JSON.stringify(plan, null, 2)}

请从以下几个方面进行分析：

1. 任务依赖关系是否合理
2. 时间估算是否准确
3. 任务粒度是否适中
4. 是否覆盖所有必要环节
5. 整体复杂度是否可控

输出格式：
{
  "issues": [
    {
      "type": "dependency|estimation|coverage|complexity",
      "severity": "low|medium|high",
      "description": "string",
      "relatedTasks": ["taskId"]
    }
  ],
  "suggestions": [
    {
      "type": "split|merge|reorder|reestimate",
      "description": "string",
      "tasks": ["taskId"],
      "suggestion": "string"
    }
  ],
  "confidence": number
}

请确保分析深入且建议具有可操作性。`;
	}

	private async parseReflectionResponse(
		response: string,
	): Promise<ReflectionResult> {
		try {
			return JSON.parse(response);
		} catch (error) {
			throw new Error("Failed to parse reflection response");
		}
	}

	private async applyImprovements(
		plan: PlanningResult,
		reflection: ReflectionResult,
	): Promise<PlanningResult> {
		const updatedPlan = { ...plan };

		// 按优先级处理改进建议
		for (const suggestion of reflection.suggestions) {
			switch (suggestion.type) {
				case "split":
					await this.splitTasks(updatedPlan, suggestion);
					break;
				case "merge":
					await this.mergeTasks(updatedPlan, suggestion);
					break;
				case "reorder":
					await this.reorderTasks(updatedPlan, suggestion);
					break;
				case "reestimate":
					await this.reestimateTasks(updatedPlan, suggestion);
					break;
			}
		}

		return updatedPlan;
	}

	private async splitTasks(
		plan: PlanningResult,
		suggestion: PlanningImprovement,
	): Promise<void> {
		const prompt = `请将以下任务拆分为更小的子任务：
任务：${JSON.stringify(suggestion.tasks)}
建议：${suggestion.suggestion}

请输出拆分后的任务列表，格式如下：
{
  "tasks": [
    {
      "id": "string",
      "title": "string",
      "description": "string",
      "dependencies": []
    }
  ]
}`;

		const response = await this.llmService.chat([
			{
				role: "system",
				content: prompt,
			},
		]);
		const { tasks } = JSON.parse(response.content);

		// 更新计划中的任务
		this.updateTasksInPlan(plan, suggestion.tasks[0], tasks);
	}

	private async mergeTasks(
		plan: PlanningResult,
		suggestion: PlanningImprovement,
	): Promise<void> {
		const prompt = `请将以下任务合并为一个更大的任务：
任务：${JSON.stringify(suggestion.tasks)}
建议：${suggestion.suggestion}

请输出合并后的任务，格式如下：
{
  "task": {
    "id": "string",
    "title": "string",
    "description": "string",
    "dependencies": []
  }
}`;

		const response = await this.llmService.chat([
			{
				role: "system",
				content: prompt,
			},
		]);
		const { task } = JSON.parse(response.content);

		// 找到所有需要合并的任务
		const tasksToMerge = suggestion.tasks;
		let targetGroupId = "";

		// 找到第一个任务所在的组
		for (const group of plan.taskGroups) {
			const firstTask = group.tasks.find((t) => t.id === tasksToMerge[0]);
			if (firstTask) {
				targetGroupId = group.id;
				break;
			}
		}

		// 在所有组中移除需要合并的任务
		for (const group of plan.taskGroups) {
			group.tasks = group.tasks.filter((t) => !tasksToMerge.includes(t.id));
		}

		// 将合并后的任务添加到目标组
		const targetGroup = plan.taskGroups.find((g) => g.id === targetGroupId);
		if (targetGroup) {
			targetGroup.tasks.push({
				...task,
				groupId: targetGroupId,
				status: "pending" as const,
				priority: 1,
			});
		}
	}

	private async reorderTasks(
		plan: PlanningResult,
		suggestion: PlanningImprovement,
	): Promise<void> {
		const prompt = `请为以下任务提供最优的执行顺序：
任务：${JSON.stringify(suggestion.tasks)}
建议：${suggestion.suggestion}

请输出排序后的任务ID列表，格式如下：
{
  "orderedTasks": ["taskId1", "taskId2", ...]
}`;

		const response = await this.llmService.chat([
			{
				role: "system",
				content: prompt,
			},
		]);
		const { orderedTasks } = JSON.parse(response.content);

		// 为每个组重新排序任务
		for (const group of plan.taskGroups) {
			// 创建任务ID到索引的映射
			const orderMap = new Map<string, number>();
			orderedTasks.forEach((id: string, index: number) => {
				orderMap.set(id, index);
			});

			// 对组内任务进行排序
			group.tasks.sort((a, b) => {
				const indexA = orderMap.get(a.id);
				const indexB = orderMap.get(b.id);

				if (indexA === undefined && indexB === undefined) return 0;
				if (indexA === undefined) return 1;
				if (indexB === undefined) return -1;

				return indexA - indexB;
			});
		}
	}

	private async reestimateTasks(
		plan: PlanningResult,
		suggestion: PlanningImprovement,
	): Promise<void> {
		// 由于移除了时间估算，这个方法可以移除或保留为空实现
		return;
	}

	private updateTasksInPlan(
		plan: PlanningResult,
		originalTaskId: string,
		newTasks: Task[],
	): void {
		for (const group of plan.taskGroups) {
			const taskIndex = group.tasks.findIndex((t) => t.id === originalTaskId);
			if (taskIndex !== -1) {
				// 移除原任务，添加新任务
				group.tasks.splice(
					taskIndex,
					1,
					...newTasks.map((t) => ({
						...t,
						groupId: group.id,
						status: "pending" as const,
					})),
				);
				break;
			}
		}
	}

	private async validateRefinements(
		plan: PlanningResult,
	): Promise<{ isValid: boolean }> {
		// 验证改进后的计划是否合理
		return { isValid: true }; // TODO: 实现实际验证逻辑
	}
}

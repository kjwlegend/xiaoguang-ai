import type { PlanningResult, PlanningTask, TaskPriority } from "../../types";
import { generateId } from "../../utils/common";

interface RawPlanningResponse {
	taskGroups: Array<{
		id: string;
		title: string;
		description: string;
		priority?: TaskPriority;
		tasks: Array<{
			id: string;
			title: string;
			description: string;
			estimatedTime: string;
			priority: TaskPriority;
			dependencies: string[];
		}>;
	}>;
	taskSummary: string;
}

export class ParsingError extends Error {
	constructor(
		message: string,
		public details?: any,
	) {
		super(message);
		this.name = "ParsingError";
	}
}

export function parseResponse(response: string): PlanningResult {
	try {
		console.log("[Parser] Attempting to parse response:", response);

		// 预处理响应
		const cleanedResponse = preprocessResponse(response);
		console.log("[Parser] Cleaned response:", cleanedResponse);

		const parsed = JSON.parse(cleanedResponse) as RawPlanningResponse;
		console.log("[Parser] Successfully parsed JSON:", parsed);

		if (!parsed.taskGroups || !Array.isArray(parsed.taskGroups)) {
			console.error("[Parser] Invalid response structure:", parsed);
			throw new ParsingError(
				"Invalid response structure: missing taskGroups array",
			);
		}

		// 如果 taskSummary 存在空格，则替换为下划线
		parsed.taskSummary = parsed.taskSummary.replace(/\s+/g, "_");

		// 验证任务组结构
		parsed.taskGroups.forEach((group, index) => {
			if (!group.title || !group.tasks || !Array.isArray(group.tasks)) {
				console.error(`[Parser] Invalid task group at index ${index}:`, group);
				throw new ParsingError(
					`Invalid task group structure at index ${index}`,
				);
			}

			group.tasks.forEach((task, taskIndex) => {
				if (!task.title) {
					console.error(
						`[Parser] Invalid task at group ${index}, task ${taskIndex}:`,
						task,
					);
					throw new ParsingError(
						`Invalid task structure at group ${index}, task ${taskIndex}`,
					);
				}
			});
		});

		// 转换为标准格式
		return {
			taskGroups: parsed.taskGroups.map((group) => ({
				id: group.id || generateId("group"),
				title: group.title,
				type: "task_group",
				tasks: group.tasks.map((task) => ({
					id: task.id || generateId("task"),
					groupId: group.id,
					title: task.title,
					description: task.description || task.title,
					status: "pending" as const,
					priority: task.priority || (1 as TaskPriority),
					dependencies: task.dependencies || [],
					type: "task",
				})),
			})),
			metadata: {
				complexity: 0,
				dependencies: extractDependencies(parsed.taskGroups),
				priority: 3 as TaskPriority,
			},
			taskSummary: parsed.taskSummary || "",
		};
	} catch (error) {
		console.error("[Parser] Parsing failed:", error);
		if (error instanceof SyntaxError) {
			console.error("[Parser] JSON syntax error:", error.message);
			throw new ParsingError("Invalid JSON format in response", error);
		}
		throw new ParsingError(
			`Failed to parse response: ${error instanceof Error ? error.message : "Unknown error"}`,
			error,
		);
	}
}

// 预处理响应文本
function preprocessResponse(response: string): string {
	try {
		console.log("[Parser] Original response:", response);

		// 1. 移除可能的 markdown 代码块标记和其他非 JSON 内容
		let cleaned = response.replace(/```(?:json)?\n?([\s\S]*?)\n?```/g, "$1");

		try {
			const parsed = JSON.parse(cleaned);
			return JSON.stringify(parsed, null, 2);
		} catch (error) {
			console.log("[Parser] First parse attempt failed:", error);

			// 尝试修复常见问题
			cleaned = cleaned
				// 修复缺失的引号
				.replace(/([{,]\s*)([^"\s{},]+):/g, '$1"$2":')
				// 修复缺失的逗号
				.replace(/}(\s*{)/g, "},$1")
				.replace(/](\s*\[)/g, "],$1")
				// 修复括号匹配
				.replace(/^[^{]*{/, "{")
				.replace(/}[^}]*$/, "}");

			// 检查并修复括号匹配
			const openBraces = (cleaned.match(/{/g) || []).length;
			const closeBraces = (cleaned.match(/}/g) || []).length;
			const openBrackets = (cleaned.match(/\[/g) || []).length;
			const closeBrackets = (cleaned.match(/\]/g) || []).length;

			if (openBraces > closeBraces) {
				cleaned += "}".repeat(openBraces - closeBraces);
			}
			if (openBrackets > closeBrackets) {
				cleaned += "]".repeat(openBrackets - closeBrackets);
			}
		}

		console.log("[Parser] Preprocessed response:", cleaned);
		return cleaned;
	} catch (error) {
		console.error("[Parser] Preprocessing failed:", error);
		return response;
	}
}

function calculateComplexity(
	taskGroups: RawPlanningResponse["taskGroups"],
): number {
	// 基于任务数量和依赖关系计算复杂度
	const taskCount = taskGroups.reduce(
		(count, group) => count + group.tasks.length,
		0,
	);
	const dependencyCount = taskGroups.reduce((count, group) => {
		return (
			count +
			group.tasks.reduce(
				(taskCount, task) => taskCount + task.dependencies.length,
				0,
			)
		);
	}, 0);

	// 简化的复杂度计算公式
	return Math.min(10, taskCount * 0.4 + dependencyCount * 0.6);
}

function extractDependencies(taskGroups: RawPlanningResponse["taskGroups"]) {
	const dependencies: string[] = [];
	taskGroups.forEach((group) => {
		group.tasks.forEach((task) => {
			task.dependencies.forEach((depId) => {
				dependencies.push(depId);
			});
		});
	});

	return dependencies;
}

function parseTimeToHours(timeStr: string): number {
	const days = timeStr.match(/(\d+)d/)?.[1] ?? "0";
	const hours = timeStr.match(/(\d+)h/)?.[1] ?? "0";
	return parseInt(days) * 8 + parseInt(hours);
}

function formatHours(hours: number): string {
	const days = Math.floor(hours / 8);
	const remainingHours = hours % 8;
	if (days === 0) return `${remainingHours}h`;
	if (remainingHours === 0) return `${days}d`;
	return `${days}d ${remainingHours}h`;
}

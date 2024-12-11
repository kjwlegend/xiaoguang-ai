import { type PlanningResult } from "./types";

interface RawPlanningResponse {
	taskGroups: Array<{
		id: string;
		title: string;
		description: string;
		priority?: number;
		tasks: Array<{
			id: string;
			title: string;
			description: string;
			estimatedTime: string;
			priority: number;
			dependencies: string[];
		}>;
	}>;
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
				id: "temp_group_id",
				title: group.title,
				description: group.description || group.title,
				status: "pending" as const,
				priority: group.priority || 1,
				tasks: group.tasks.map((task) => ({
					id: "temp_task_id",
					groupId: "temp_group_id",
					title: task.title,
					description: task.description || task.title,
					status: "pending" as const,
					priority: task.priority || 1,
					dependencies: [],
				})),
			})),
			analysis: {
				complexity: 0,
				dependencies: [],
			},
			metadata: {
				modelUsed: "",
				timestamp: new Date().toISOString(),
				planningDuration: 0,
			},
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

		// // 3. 清理控制字符和无效字符
		// cleaned = cleaned
		// 	// 移除所有控制字符（除了空格和换行）
		// 	.replace(/[\x00-\x09\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, "")
		// 	// 移除 BOM
		// 	.replace(/^\uFEFF/, "")
		// 	// 移除零宽字符
		// 	.replace(/[\u200B-\u200D\uFEFF]/g, "")
		// 	// 规范化换行符
		// 	.replace(/\r\n?/g, "\n");

		// // 4. 移除所有多余的引号和空格
		// cleaned = cleaned
		// 	// 移除行首行尾的引号和空格
		// 	.replace(/^\s*"|"\s*$/gm, "")
		// 	// 移除行中多余的引号
		// 	.replace(/",\s*"/g, ",")
		// 	// 移除属性值后的多余引号
		// 	.replace(/:\s*"([^"]*)",?\s*$/gm, ': "$1",')
		// 	// 移除数组元素间的多余引号
		// 	.replace(/\[\s*"(\[{)/g, "[$1")
		// 	.replace(/(\]})",\s*"/g, "$1,")
		// 	// 移除多余的空格
		// 	.replace(/\s+/g, " ");

		// // 5. 重建正确的 JSON 结构
		// cleaned = cleaned
		// 	// 确保属性名有引号
		// 	.replace(/([{,]\s*)(\w+)(\s*:)/g, '$1"$2"$3')
		// 	// 确保字符串值有引号
		// 	.replace(/:\s*([^",\s{}[\]]+)([,}])/g, ': "$1"$2')
		// 	// 修复布尔值和数字
		// 	.replace(/:\s*"(true|false|null|\d+)"([,}])/g, ": $1$2")
		// 	// 修复数组
		// 	.replace(/:\s*"(\[.*?\])"([,}])/g, ": $1$2")
		// 	// 修复嵌套对象
		// 	.replace(/:\s*"({.*?})"([,}])/g, ": $1$2");

		// // 6. 最终清理
		// cleaned = cleaned
		// 	// 移除多余的逗号
		// 	.replace(/,(\s*[}\]])/g, "$1")
		// 	// 确保正确的空格
		// 	.replace(/([{[,:])\s*/g, "$1 ")
		// 	.replace(/\s*([}\]])/g, " $1");

		// 7. 验证和格式化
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

function calculateTotalTime(
	taskGroups: RawPlanningResponse["taskGroups"],
): string {
	const totalHours = taskGroups.reduce((total, group) => {
		return (
			total +
			group.tasks.reduce((groupTotal, task) => {
				const hours = parseTimeToHours(task.estimatedTime);
				return groupTotal + hours;
			}, 0)
		);
	}, 0);

	return formatHours(totalHours);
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
	const dependencies: Array<{
		source: string;
		target: string;
		type: "blocking" | "optional" | "parallel";
	}> = [];

	taskGroups.forEach((group) => {
		group.tasks.forEach((task) => {
			task.dependencies.forEach((depId) => {
				dependencies.push({
					source: depId,
					target: task.id,
					type: "blocking", // 默认为阻塞依赖
				});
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

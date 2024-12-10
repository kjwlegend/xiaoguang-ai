import { type PlanningResult } from "./types";

interface RawPlanningResponse {
	taskGroups: Array<{
		id: string;
		title: string;
		description: string;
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
		// 1. 解析 JSON
		const parsed = JSON.parse(response) as RawPlanningResponse;

		// 2. 验证基本结构
		if (!parsed.taskGroups || !Array.isArray(parsed.taskGroups)) {
			throw new ParsingError(
				"Invalid response structure: missing taskGroups array",
			);
		}

		// 3. 转换为 PlanningResult
		return {
			taskGroups: parsed.taskGroups.map((group) => ({
				id: group.id,
				title: group.title,
				description: group.description,
				status: "pending" as const,
				priority: 1,
				tasks: group.tasks.map((task) => ({
					id: task.id,
					groupId: group.id,
					title: task.title,
					description: task.description,
					status: "pending" as const,
					priority: task.priority || 1,
					dependencies: task.dependencies || [],
				})),
			})),
			analysis: {
				complexity: calculateComplexity(parsed.taskGroups),
				dependencies: extractDependencies(parsed.taskGroups),
			},
			metadata: {
				modelUsed: "unknown",
				timestamp: new Date().toISOString(),
				planningDuration: 0,
			},
		};
	} catch (error) {
		if (error instanceof ParsingError) {
			throw error;
		}
		throw new ParsingError("Failed to parse planning response", {
			cause: error,
		});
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

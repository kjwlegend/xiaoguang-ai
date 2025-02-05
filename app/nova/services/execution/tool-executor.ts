import {
	type Tool,
	type ToolResult,
	type ToolContext,
	type ToolRegistry,
} from "../tools/types";
import { type ExecutionContext, type ToolExecutor } from "./types";
import { toolRegistry } from "../tools/registry";
import { ToolExecutionResult } from "./types/results";

export class ToolExecutorImpl implements ToolExecutor {
	async initialize(): Promise<void> {
		// 初始化工具执行器
	}

	async getAvailableTools(): Promise<Record<string, Tool>> {
		const tools = toolRegistry.list();
		return tools.reduce(
			(acc, tool) => {
				acc[tool.id] = tool;
				return acc;
			},
			{} as Record<string, Tool>,
		);
	}

	async selectTool(
		context: ExecutionContext,
		requirement: string,
	): Promise<Tool> {
		// 基于需求选择合适的工具
		// 这里可以使用 LLM 来进行工具选择
		const tools = toolRegistry.list();

		// 简单实现：基于工具描述的关键词匹配
		const matchedTool = tools.find((tool) =>
			tool.description.toLowerCase().includes(requirement.toLowerCase()),
		);

		if (!matchedTool) {
			throw new Error(`No suitable tool found for requirement: ${requirement}`);
		}

		return matchedTool;
	}

	async executeTool(tool: Tool, params: any): Promise<ToolExecutionResult> {
		// 创建工具执行上下文
		const toolContext: ToolContext = {
			task: {
				id: "current-task-id",
				goal: "current-goal",
			},
			memory: {
				get: async (key: string) => {
					return null;
				},
				set: async (key: string, value: any) => {
					// 实现记忆存储
				},
			},
			env: Object.fromEntries(
				Object.entries(process.env).filter(([_, v]) => v !== undefined),
			) as Record<string, string>,
		};

		const result = await toolRegistry.execute(tool.id, params, toolContext);
		return {
			success: result.success,
			result: result.data,
			error: result.error,
		};
	}
}

// 导出单例
export const toolExecutor = new ToolExecutorImpl();

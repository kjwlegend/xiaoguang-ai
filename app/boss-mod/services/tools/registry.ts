import { EventEmitter } from "events";
import {
	type Tool,
	type ToolResult,
	type ToolRegistry,
	type ToolContext,
	type ToolCategory,
} from "./types";
import { weatherTools } from "./implementations/weather";
import { fileWriteTool, fileListTool, fileTools } from "./implementations/file";
import { webTools } from "./implementations/web-tools";

export class ToolRegistryImpl extends EventEmitter implements ToolRegistry {
	private tools = new Map<string, Tool>();
	private executionHistory = new Map<
		string,
		{
			successes: number;
			failures: number;
			avgDuration: number;
		}
	>();

	register(tool: Tool): void {
		if (this.tools.has(tool.id)) {
			throw new Error(`Tool with id ${tool.id} already exists`);
		}
		this.tools.set(tool.id, tool);
		this.emit("tool:registered", tool);
	}

	unregister(toolId: string): void {
		if (this.tools.delete(toolId)) {
			this.emit("tool:unregistered", toolId);
		}
	}

	get(toolId: string): Tool | undefined {
		return this.tools.get(toolId);
	}

	list(category?: ToolCategory): Tool[] {
		const tools = Array.from(this.tools.values());
		return category
			? tools.filter((tool) => tool.category === category)
			: tools;
	}

	async execute(
		toolId: string,
		params: any,
		context: ToolContext,
	): Promise<ToolResult> {
		const tool = this.tools.get(toolId);
		if (!tool) {
			throw new Error(`Tool ${toolId} not found`);
		}

		// 验证参数
		if (!tool.validate(params)) {
			throw new Error(`Invalid parameters for tool ${toolId}`);
		}

		const startTime = Date.now();
		try {
			// 执行工具
			this.emit("tool:executing", { tool, params, context });
			const data = await tool.execute(params);

			// 更新统计
			this.updateStats(toolId, true, Date.now() - startTime);

			const result: ToolResult = {
				success: true,
				data,
				metadata: {
					duration: Date.now() - startTime,
				},
			};

			this.emit("tool:executed", { tool, result, context });
			return result;
		} catch (error) {
			// 更新统计
			this.updateStats(toolId, false, Date.now() - startTime);

			const result: ToolResult = {
				success: false,
				error: error as Error,
				metadata: {
					duration: Date.now() - startTime,
				},
			};

			this.emit("tool:failed", { tool, error, context });
			return result;
		}
	}

	private updateStats(
		toolId: string,
		success: boolean,
		duration: number,
	): void {
		const stats = this.executionHistory.get(toolId) || {
			successes: 0,
			failures: 0,
			avgDuration: 0,
		};

		if (success) {
			stats.successes++;
		} else {
			stats.failures++;
		}

		const totalExecutions = stats.successes + stats.failures;
		stats.avgDuration =
			(stats.avgDuration * (totalExecutions - 1) + duration) / totalExecutions;

		this.executionHistory.set(toolId, stats);
	}
}

// 导出单例
export const toolRegistry = new ToolRegistryImpl();

// 在适当的位置注册工具
weatherTools.forEach((tool) => toolRegistry.register(tool));
// fileTools.forEach((tool) => toolRegistry.register(tool));
webTools.forEach((tool) => toolRegistry.register(tool));

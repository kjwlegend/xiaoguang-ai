import { EventEmitter } from "events";
import { LLMService } from "@/app/services/llm/types";
import { Tool } from "../tools/types";
import {
	ExecutionContext,
	ExecutionStep,
	ToolExecutor,
	ExecutionEventType,
	ExecutionEventDataMap,
	CacheConfig,
} from "./types";
import { EXECUTION_PROMPT } from "./prompts";
import { ToolResultCache } from "./cache";

export class ExecutionExecutor extends EventEmitter {
	private toolCache: ToolResultCache;
	private cacheConfig: CacheConfig = {
		enabled: true,
		ttl: 30 * 60 * 1000, // 30 minutes
		maxSize: 100,
		toolSpecificTTL: {
			weather_location: 30 * 60 * 1000,
			weather_forecast: 30 * 60 * 1000,
			location_ip: 60 * 60 * 1000,
		},
		default: 5 * 60 * 1000,
	};

	constructor(
		private llmService: LLMService,
		private toolExecutor: ToolExecutor,
	) {
		super();
		this.toolCache = new ToolResultCache();
	}

	async initialize(): Promise<void> {
		await this.toolExecutor.initialize();
		this.toolCache.clear();
	}

	async executeSteps(
		steps: ExecutionStep[],
		context: ExecutionContext,
	): Promise<any[]> {
		const results = [];

		for (const step of steps) {
			try {
				// 发出步骤开始事件
				this.emit("step:started", { task: context.task, step });

				// 执行步骤
				const result = await this.executeStep(step, context);
				results.push(result);

				// 发出步骤完成事件
				this.emit("step:completed", { task: context.task, step, result });

				// 检查执行状态
				if (context.state.status === "paused") {
					await this.waitForResume();
				}

				if (!result.success) {
					throw new Error(`Step ${step.id} failed: ${result.error}`);
				}
			} catch (error) {
				console.error(`[ExecutionExecutor] Step execution failed:`, error);
				this.emit("step:failed", { task: context.task, step, error });
				throw error;
			}
		}

		return results;
	}

	async executeStep(
		step: ExecutionStep,
		context: ExecutionContext,
	): Promise<any> {
		console.log(`[ExecutionExecutor] Executing step: ${step.id}`);

		try {
			// 1. 准备执行上下文
			const executionContext = this.prepareExecutionContext(step, context);

			// 2. 获取LLM执行建议
			const executionPlan = await this.getExecutionPlan(step, executionContext);

			// 3. 执行工具调用
			if (executionPlan.functionCall) {
				return await this.executeToolCall(
					executionPlan.functionCall,
					step,
					context,
				);
			}

			// 4. 处理纯文本响应
			return {
				success: true,
				output: executionPlan.content,
				type: "text",
				stepId: step.id,
			};
		} catch (error) {
			console.error(`[ExecutionExecutor] Step execution error:`, error);
			return {
				success: false,
				error: error instanceof Error ? error.message : String(error),
				type: "error",
				stepId: step.id,
			};
		}
	}

	async getAvailableTools(): Promise<Record<string, Tool>> {
		return this.toolExecutor.getAvailableTools();
	}

	private async getExecutionPlan(step: ExecutionStep, context: any) {
		const executionPrompt = EXECUTION_PROMPT(
			step.content,
			JSON.stringify(context),
			this.getAvailableToolsDescription(),
		);

		return await this.llmService.chat(
			[{ role: "user", content: executionPrompt }],
			{
				functions: await this.getToolFunctions(),
				model: "gpt-4o-mini",
			},
		);
	}

	private async executeToolCall(
		functionCall: { name: string; arguments: any },
		step: ExecutionStep,
		context: ExecutionContext,
	) {
		const { name, arguments: args } = functionCall;

		// 检查缓存
		const cachedResult = this.toolCache.get(name, args);
		if (cachedResult) {
			return {
				success: true,
				output: cachedResult,
				type: "tool",
				toolUsed: name,
				fromCache: true,
				stepId: step.id,
			};
		}

		// 执行工具
		const tool = (await this.toolExecutor.getAvailableTools())[name];
		if (!tool) {
			throw new Error(`Tool ${name} not found`);
		}

		const result = await this.toolExecutor.executeTool(tool, args);

		// 缓存结果
		if (result.success) {
			const ttl = this.getToolCacheTTL(name);
			this.toolCache.set(name, args, result.result, ttl);
		}

		return {
			success: result.success,
			output: result.result,
			error: result.error,
			type: "tool",
			toolUsed: name,
			fromCache: false,
			stepId: step.id,
		};
	}

	private prepareExecutionContext(
		step: ExecutionStep,
		context: ExecutionContext,
	) {
		return {
			step: {
				id: step.id,
				content: step.content,
				type: step.type,
				tools: step.tools,
			},
			task: {
				id: context.task.id,
				title: context.task.title,
				goal: context.goal,
			},
			previousResults: context.state.results,
			availableTools: Object.keys(context.tools),
		};
	}

	private async getToolFunctions() {
		const tools = await this.toolExecutor.getAvailableTools();
		return Object.entries(tools).map(([id, tool]) => ({
			name: id,
			description: tool.description,
			parameters: tool.parameters,
		}));
	}

	private getToolCacheTTL(toolId: string): number {
		return (
			this.cacheConfig.toolSpecificTTL?.[toolId] || this.cacheConfig.default
		);
	}

	private async waitForResume(): Promise<void> {
		return new Promise((resolve) => {
			const handler = () => {
				this.off("execution:resumed", handler);
				resolve();
			};
			this.on("execution:resumed", handler);
		});
	}

	private getAvailableToolsDescription(): string {
		return Object.entries(this.toolExecutor)
			.map(([id, tool]) => `${id}: ${tool.description}`)
			.join("\n");
	}

	// Event typing
	on<E extends ExecutionEventType>(
		event: E,
		listener: (data: ExecutionEventDataMap[E]) => void,
	): this {
		return super.on(event, listener);
	}
}

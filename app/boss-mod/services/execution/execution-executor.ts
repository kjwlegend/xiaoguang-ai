import { EventEmitter } from "events";
import { LLMService, ModelType } from "@/app/services/llm/types";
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
import { TaskStatus } from "../tasks/types";
import { ExecutionMemoryManager } from "./execution-memory-manager";
import { MemoryService } from "../memory/types";
import { ModelPreference, ServiceManager } from "../service-manager";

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
		private memoryManager: ExecutionMemoryManager,
	) {
		super();
		this.toolCache = new ToolResultCache();
	}

	get actionModel(): ModelType {
		return ServiceManager.modelPreference.actionModel;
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
		const executedSteps = new Map<string, ExecutionStep>();

		for (const step of steps) {
			try {
				// 更新步骤状态
				const updatedStep = {
					...step,
					status: "executing" as TaskStatus,
					timestamp: new Date().toISOString(),
				};
				executedSteps.set(step.id, updatedStep);

				// 发出步骤开始事件，包含所有已执行步骤的状态
				this.emit("step:started", {
					task: context.tasks.current,
					step: updatedStep,
					executedSteps: Array.from(executedSteps.values()),
				});

				// 执行步骤
				const result = await this.executeStep(updatedStep, context);
				results.push(result);

				// 将结果添加到 context
				context.state.taskExecutions[context.tasks.current.id].results[
					step.id
				] = result;

				// 任务执行成功将 该任务从 context.state.taskExecutions 从pending 转移到 completed
				if (result.success) {
					context.state.taskExecutions[context.tasks.current.id].steps.pending =
						context.state.taskExecutions[
							context.tasks.current.id
						].steps.pending.filter((step) => step.id !== step.id);
					context.state.taskExecutions[
						context.tasks.current.id
					].steps.completed.push(step);

					// 储存执行记忆
					await this.memoryManager.storeStepMemory(step, result, context);
				}

				console.log("context state", context.state.taskExecutions);

				// 更新完成状态
				const completedStep = {
					...updatedStep,
					status: "completed" as TaskStatus,
					result,
					timestamp: new Date().toISOString(),
				};
				executedSteps.set(step.id, completedStep);

				// 发出步骤完成事件，包含所有已执行步骤的状态
				this.emit("step:completed", {
					task: context.tasks.current,
					step: completedStep,
					result,
					executedSteps: Array.from(executedSteps.values()),
				});

				// 检查执行状态
				if (context.state.status === "paused") {
					await this.waitForResume();
				}

				if (!result.success) {
					throw new Error(`Step ${step.id} failed: ${result.error}`);
				}
			} catch (error) {
				console.error(`[ExecutionExecutor] Step execution failed:`, error);
				this.emit("step:failed", {
					task: context.tasks.current,
					step,
					error,
				});
				throw error;
			}
		}
		console.log("results", results);

		return results;
	}

	async executeStep(
		step: ExecutionStep,
		context: ExecutionContext,
	): Promise<any> {
		console.log(`[ExecutionExecutor] "execute" step: ${step.id}`);

		try {
			// 1. 准备执行上下文
			const executionContext = await this.prepareExecutionContext(
				step,
				context,
			);
			console.log("executionContext", executionContext);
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
			context,
			await this.getAvailableToolsDescription(step.tools),
		);

		return await this.llmService.chat(
			[{ role: "user", content: executionPrompt }],
			{
				functions: await this.getToolFunctions(step.tools),
				model: this.actionModel,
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
		console.log("tool result", result);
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

	private async prepareExecutionContext(
		step: ExecutionStep,
		context: ExecutionContext,
	): Promise<any> {
		// Get previous step results
		const currentTaskExecution =
			context.state.taskExecutions[context.tasks.current.id];
		const previousStepResults = currentTaskExecution.steps.completed.reduce(
			(acc, step) => ({
				...acc,
				[step.id]: currentTaskExecution.results[step.id],
			}),
			{},
		);

		// Find previous dependent tasks
		const previousTasks = context.tasks.history
			.filter((task) => context.tasks.current.dependencies?.includes(task.id))
			.map((task) => ({
				id: task.id,
				title: task.title,
				description: task.description,
			}));
		// Get relevant memories for the current task and step
		const relevantMemories = await this.memoryManager.findRelevantMemories(
			context.tasks.current,
			context,
			5,
		);

		return {
			step: {
				id: step.id,
				content: step.content,
				type: step.type,
				tools: step.tools,
			},
			currentTask: {
				id: context.tasks.current.id,
				title: context.tasks.current.title,
				goal: context.goal,
			},
			constraints: context.constraints,
			memories: relevantMemories,
			previousStepResults,
			previousTasks,
			availableTools: Object.keys(context.tools),
		};
	}

	private async getToolFunctions(stepTools?: string[]) {
		if (!stepTools?.length) {
			return [];
		}

		const allTools = await this.toolExecutor.getAvailableTools();

		// 只返回步骤中指定的工具
		return stepTools
			.filter((toolId) => allTools[toolId]) // 确保工具存在
			.map((toolId) => ({
				name: toolId,
				description: allTools[toolId].description,
				parameters: allTools[toolId].parameters,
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

	private async getAvailableToolsDescription(
		stepTools?: string[],
	): Promise<string> {
		if (!stepTools?.length) {
			return "";
		}

		const allTools = await this.toolExecutor.getAvailableTools();

		// 只返回步骤中指定的工具描述
		return stepTools
			.filter((toolId) => allTools[toolId]) // 确保工具存在
			.map((toolId) => `${toolId}: ${allTools[toolId].description}`)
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

import { EventEmitter } from "events";
import { type Task } from "../tasks/types";
import { type TaskMemory } from "../memory/types";
import { type Tool } from "../tools/types";
import { type MemoryService } from "../memory/types";
import {
	type ExecutionContext,
	type ExecutionResult,
	type ExecutionStep,
	type ExecutionStrategy,
	type ToolExecutor,
	type ExecutionEvent,
	type ExecutionEventMap,
	type ExecutionState,
	type CacheConfig,
} from "./types";
import { toolExecutor } from "./tool-executor";
import { type LLMService } from "../../../services/llm/types";
import {
	ANALYSIS_PROMPT,
	EXECUTION_PROMPT,
	REFLECTION_PROMPT,
} from "./prompts";
import { parseAnalysisResponse, parseReflectionResponse } from "./parser";
import { ClientLLMService } from "@/app/services/llm/client-service";
import { ToolResultCache } from "./cache";

export class ExecutionAgent extends EventEmitter {
	private context: ExecutionContext | null = null;
	private toolExecutor: ToolExecutor;
	private llmService: LLMService;
	private toolCache: ToolResultCache;
	// private strategy: ExecutionStrategy;

	constructor(private memoryService: MemoryService) {
		super();
		this.toolExecutor = toolExecutor;
		this.llmService = new ClientLLMService();
		this.toolCache = new ToolResultCache();
		// this.strategy = new DefaultExecutionStrategy();
	}

	async execute(task: Task): Promise<ExecutionResult> {
		console.log("=== Execution Started ===");
		console.log("Task:", task);

		// 1. 初始化执行上下文
		console.log("\n1. Initializing Context...");
		this.context = await this.initializeContext(task);
		console.log("Context initialized:", this.context);

		try {
			// 2. 获取所有可用工具
			const availableTools = await this.toolExecutor.getAvailableTools();

			// 3. 使用 LLM 进行分析，并为每个步骤分配工具
			console.log("\n2. Starting LLM Analysis...");
			const analysis = await this.analyzeWithLLM(task, availableTools);
			console.log("Analysis result:", analysis);

			// 3. 执行阶段
			console.log("\n3. Starting Execution Phase...");
			for (const step of analysis.plan) {
				console.log(`\nExecuting step: ${step.id}`);

				// 检查是否暂停
				if (this.context.state.status === "paused") {
					console.log("Execution paused, waiting for resume...");
					await this.waitForResume();
					console.log("Execution resumed");
				}

				// 更新状态
				this.context.state.step++;
				this.context.state.status = "running";
				console.log("Updated state:", this.context.state);

				// 发出步骤开始事件
				this.emit("stepStart", { step });
				console.log("Step start event emitted");

				try {
					// 使用 LLM 执行步骤
					console.log("Executing step with LLM...");
					const result = await this.executeStepWithLLM(step, this.context);
					if (!result.success) {
						console.error(`Step execution failed: ${step.action}`);
						throw new Error(`Step ${step.action} failed`);
					}
					console.log("Step execution result:", result);

					// 存储结果
					this.context.state.results.push(result.output);
					console.log("Result stored in context");

					// 发出步骤完成事件
					this.emit("stepComplete", { step, result: result.output });
					console.log("Step complete event emitted");

					// 如果有下一步建议，添加到计划中
					if (result.nextStep) {
						console.log("Adding suggested next step to plan:", result.nextStep);
						analysis.plan.push(result.nextStep);
					}
				} catch (error) {
					console.error("Step execution error:", error);
					this.emit("error", { error, step });
					throw error;
				}
			}

			// 4. 反思阶段
			console.log("\n4. Starting Reflection Phase...");
			const reflectionResponse = await this.llmService.chat(
				[
					{
						role: "user",
						content: REFLECTION_PROMPT(task, this.context.state.results),
					},
				],
				{
					model: "gpt-4o-mini",
				},
			);
			console.log("Reflection response:", reflectionResponse);

			const reflection = parseReflectionResponse(reflectionResponse.content);
			console.log("Parsed reflection:", reflection);

			// 5. 处理反思结果
			console.log("\n5. Processing Reflection Results...");
			if (!reflection.success && reflection.needsReplanning) {
				console.error("Task needs replanning");
				// throw new Error("Task needs replanning");
			}

			// 6. 存储记忆
			console.log("\n6. Storing Execution Memory...");
			await this.storeExecutionMemory({
				memory: {
					content: reflectionResponse.content,

					metadata: {
						improvements: reflection.improvements,
					},
				},
			});
			console.log("Memory stored successfully");

			const result = {
				success: reflection.success,
				output: this.context.state.results,
				steps: analysis.plan,
				metrics: this.calculateMetrics(this.context),
			};

			console.log("\n=== Execution Completed ===");
			console.log("Final result:", result);

			this.emit("complete", { result });
			return result;
		} catch (error) {
			console.error("\n=== Execution Failed ===");
			console.error("Error:", error);

			if (this.context) {
				this.context.state.status = "failed";
				this.context.state.error = error as Error;
				console.error("Updated context state:", this.context.state);
			}
			throw error;
		}
	}

	pause(reason?: string): void {
		if (this.context && this.context.state.status === "running") {
			this.context.state.status = "paused";
			this.emit("pause", { reason });
		}
	}

	resume(): void {
		if (this.context && this.context.state.status === "paused") {
			this.context.state.status = "running";
			this.emit("resume");
		}
	}

	getStatus(): ExecutionContext | null {
		return this.context;
	}

	on<E extends ExecutionEvent>(
		event: E,
		listener: (data: ExecutionEventMap[E]) => void,
	): this {
		return super.on(event, listener);
	}

	private async initializeContext(task: Task): Promise<ExecutionContext> {
		const memory = await this.memoryService.searchMemories({
			taskType: task.metadata?.type,
			domain: task.metadata?.domain,
			importance: 3,
		});

		// 不再在这里加载所有工具
		return {
			task,
			goal: task.description,
			memory,
			tools: {}, // 初始化为空对象
			state: {
				status: "pending",
				step: 0,
				results: [],
				startTime: Date.now(),
			},
		};
	}

	private calculateMetrics(context: ExecutionContext) {
		return {
			duration: Date.now() - context.state.startTime!,
			toolsUsed: Array.from(
				new Set(
					context.state.results
						.filter((r) => r.toolUsed)
						.map((r) => r.toolUsed),
				),
			),
			memoryAccessed: context.memory.length,
		};
	}

	private async waitForResume(): Promise<void> {
		return new Promise((resolve) => {
			const handler = () => {
				this.off("resume", handler);
				resolve();
			};
			this.on("resume", handler);
		});
	}

	async storeExecutionMemory(reflection: {
		memory?: Partial<TaskMemory>;
	}): Promise<void> {
		if (!reflection.memory || !this.context) return;

		const memory: TaskMemory = {
			id: `mem-${Date.now()}`,
			type: "experience",
			content: reflection.memory.content || "",
			timestamp: new Date().toISOString(),
			taskContext: {
				taskId: this.context.task.id,
				taskType: this.context.task.metadata?.type || "unknown",
				problemDomain: this.context.task.metadata?.domain || "general",
				toolsUsed: this.context.state.results
					.filter((r) => r.toolUsed)
					.map((r) => r.toolUsed),
			},
			relationships: {
				relatedTasks: [this.context.task.id],
				dependencies: this.context.task.dependencies,
				concepts: reflection.memory.relationships?.concepts || [],
			},
			metadata: {
				importance: 3,
				useCount: 0,
				lastAccessed: new Date().toISOString(),
				successRate: 1.0,
				tags: [],
				improvements: reflection.improvements,
			},
		};

		await this.memoryService.storeMemory(memory);
	}

	private async analyzeWithLLM(
		task: Task,
		availableTools: Record<string, Tool>,
	) {
		try {
			const response = await this.llmService.chat(
				[
					{
						role: "user",
						content: ANALYSIS_PROMPT(task, Object.values(availableTools)),
					},
				],
				{ model: "gpt-4o-mini" },
			);

			const analysis = parseAnalysisResponse(response.content);

			// 验证并过滤每个步骤的工具
			analysis.plan = await Promise.all(
				analysis.plan.map(async (step) => {
					// 获取该步骤需要的工具
					const stepTools: Record<string, Tool> = {};
					for (const toolId of step.tools || []) {
						const tool = availableTools[toolId];
						if (tool) {
							stepTools[toolId] = tool;
						} else {
							console.warn(`Tool ${toolId} not found for step ${step.id}`);
						}
					}

					return {
						...step,
						tools: Object.keys(stepTools), // 更新为实际可用的工具ID列表
						_toolsMap: stepTools, // 临时存储工具映射
					};
				}),
			);

			return analysis;
		} catch (error) {
			console.error("Analysis failed:", error);
			throw error;
		}
	}

	private async executeStepWithLLM(
		step: ExecutionStep,
		context: ExecutionContext,
	): Promise<{
		success: boolean;
		output: {
			type: "tool" | "text";
			content?: string;
			toolUsed?: string;
			toolResult?: any;
			metadata?: {
				duration?: number;
				attempts?: number;
				validation?: { isValid: boolean; reason?: string };
				fromCache?: boolean;
			};
		};
		nextStep?: ExecutionStep;
	}> {
		console.log("\n=== Executing Step with LLM ===");
		console.log("Step:", step);
		console.log("Context:", context);

		// 使用类型安全的方式获取工具映射
		const stepTools: Record<string, Tool> = step._toolsMap || {};
		delete step._toolsMap; // 清理临时数据

		// 更新上下文中的工具
		context.tools = stepTools;

		// 1. 构建完整的上下文提示
		console.log("\n1. Building Context Prompt...");
		const contextPrompt = {
			goal: context.goal,
			task: {
				id: context.task.id,
				title: context.task.title,
				description: context.task.description,
				metadata: context.task.metadata,
			},
			currentStep: {
				action: step.action,
				status: step.status,
				type: step.type,
			},
			progress: {
				completedSteps: context.state.results.length,
				currentStepNumber: context.state.step,
				results: context.state.results,
			},
			relevantMemories: context.memory
				.filter((mem) => {
					// 过滤相关记忆
					const isRelevantType =
						mem.taskContext.taskType === context.task.metadata?.type;
					const isRelevantDomain =
						mem.taskContext.problemDomain === context.task.metadata?.domain;
					const isHighImportance = mem.metadata.importance >= 3;
					return isRelevantType || isRelevantDomain || isHighImportance;
				})
				.slice(0, 5) // 限制数量
				.map((mem) => ({
					content: mem.content,
					taskType: mem.taskContext.taskType,
					toolsUsed: mem.taskContext.toolsUsed,
					successRate: mem.metadata.successRate,
				})),
		};

		// 2. 构建工具函数定义
		console.log("\n2. Building Tool Definitions...");
		const functions = Object.entries(stepTools).map(([id, tool]) => ({
			name: id,
			description: tool.description,
			parameters: tool.parameters,
		}));
		console.log("Tool definitions:", functions);

		// 3. 构建执行提示
		console.log("\n3. Building Execution Prompt...");
		const executionPrompt = EXECUTION_PROMPT(
			step.action,
			JSON.stringify(contextPrompt),
			functions.map((f) => f.name + ": " + f.description).join("\n"),
		);
		console.log("Execution prompt:", executionPrompt);

		// 4. 调用 LLM
		console.log("\n4. Calling LLM...");
		const response = await this.llmService.chat(
			[
				{
					role: "user",
					content: executionPrompt,
				},
			],
			{
				functions,
				model: "gpt-4o-mini",
			},
		);
		console.log("LLM Response:", response);

		// 5. 处理响应
		console.log("\n5. Processing Response...");
		if (response.functionCall) {
			console.log("Function call detected:", response.functionCall);
			const { name, arguments: args } = response.functionCall;
			const tool = stepTools[name];

			if (!tool) {
				console.error("Tool not found:", name);
				throw new Error(`Tool ${name} not found`);
			}

			try {
				// 检查缓存
				const cachedResult = this.toolCache.get(name, args);
				if (cachedResult) {
					console.log(`Using cached result for tool ${name}`);
					return {
						success: true,
						output: {
							type: "tool",
							toolUsed: name,
							toolResult: cachedResult,
							metadata: {
								fromCache: true,
							},
						},
					};
				}

				// 执行工具
				console.log("Executing tool:", name);
				const startTime = Date.now();
				const result = await tool.execute(args);
				const duration = Date.now() - startTime;

				// 缓存结果
				// 为不同的工具设置不同的过期时间
				const expiresIn = this.getToolCacheExpiration(name);
				this.toolCache.set(name, args, result, expiresIn);

				return {
					success: true,
					output: {
						type: "tool",
						toolUsed: name,
						toolResult: result,
						metadata: {
							duration,
							fromCache: false,
						},
					},
				};
			} catch (error) {
				console.error("Tool execution error:", error);
				const attempts = (step.attempts || 0) + 1;
				console.log("Attempt count:", attempts);

				return {
					success: false,
					output: {
						type: "tool",
						toolUsed: name,
						metadata: {
							attempts,
							error: error instanceof Error ? error.message : String(error),
						},
					},
					nextStep: attempts < 3 ? { ...step, attempts } : undefined,
				};
			}
		}

		// 处理文本响应
		console.log("Processing text response...");
		return {
			success: true,
			output: {
				type: "text",
				content: response.content,
				metadata: {
					duration: Date.now() - context.state.startTime!,
				},
			},
		};
	}

	// 添加结果验证方法
	private async validateResult(
		result: any,
		step: ExecutionStep,
		context: ExecutionContext,
	): Promise<{ isValid: boolean; reason?: string }> {
		// 基本验证
		if (!result) {
			return { isValid: false, reason: "Empty result" };
		}

		// 使用 LLM 验证结果
		const validationPrompt = `
			Please validate the execution result:
			Step: ${step.action}
			Result: ${JSON.stringify(result)}
			Expected outcome: ${step.expectedOutcome || "Not specified"}
			
			Validate if:
			1. The result matches the step's objective
			2. The output format is correct
			3. There are no obvious errors
			
			Respond with:
			{
				"isValid": boolean,
				"reason": string (if not valid)
			}
		`;

		try {
			const validation = await this.llmService.chat(
				[{ role: "user", content: validationPrompt }],
				{
					model: "gpt-4o-mini",
				},
			);

			return JSON.parse(validation.content);
		} catch (error) {
			// 如果 LLM 验证失败，返回基本验证结果
			return { isValid: true };
		}
	}

	private getToolCacheExpiration(toolId: string): number {
		const cacheConfig: CacheConfig = {
			weather_location: 30 * 60 * 1000,
			weather_forecast: 30 * 60 * 1000,
			location_ip: 60 * 60 * 1000,
			default: 5 * 60 * 1000,
		};

		return cacheConfig[toolId] || cacheConfig.default;
	}
}

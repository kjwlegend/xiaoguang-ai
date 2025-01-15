import { EventEmitter } from "events";
import { type Task } from "../tasks/types";
import { TaskStatus, type TaskMemory, ExecutionStep } from "../../types";
import { type Tool } from "../tools/types";
import { type MemoryService } from "../memory/types";
import {
	type ExecutionContext,
	type ExecutionResult,
	type ToolExecutor,
	type ExecutionEvent,
	type ExecutionEventMap,
	type CacheConfig,
} from "./types";

import {} from "../../types";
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
import { TaskManager } from "../tasks/manager";
import { workspaceManager } from "../workspace/manager";
import { TaskAnalysisHistory } from "./types";
import { OutputService } from "../output/types";

export class ExecutionAgent extends EventEmitter {
	private context: ExecutionContext | null = null;
	private toolExecutor: ToolExecutor;
	private toolCache: ToolResultCache;

	constructor(
		private memoryService: MemoryService,
		private llmService: LLMService,
		private taskManager: TaskManager,
		private outputService: OutputService,
	) {
		super();
		this.toolExecutor = toolExecutor;
		this.toolCache = new ToolResultCache();
	}

	public async initialize(): Promise<void> {
		console.log("[ExecutionAgent] Initializing...");

		// 1. 清理现有状态
		this.context = null;
		this.toolCache.clear();

		// 2. 初始化工具执行器
		await this.toolExecutor.initialize?.();

		// 3. 设置事件监听器
		this.setupEventListeners();

		// 4. 发出初始化完成事件
		this.emit("initialized");
	}

	private setupEventListeners(): void {
		// 监听任务状态变化
		this.taskManager.on("taskUpdated", (task) => {
			if (this.context?.task.id === task.id) {
				this.handleTaskUpdate(task);
			}
		});
	}

	on<E extends ExecutionEvent>(
		event: E,
		listener: (data: ExecutionEventMap[E]) => void,
	): this {
		return super.on(event, listener);
	}

	private async handleTaskUpdate(task: Task): Promise<void> {
		if (!this.context) return;

		console.log("[ExecutionAgent] Handling task update:", task.id);

		// 更新上下文中的任务状态
		this.context.task = task;

		// 根据任务状态调整执行状态
		switch (task.status) {
			case "paused":
				this.context.state.status = "paused";
				this.emit("paused", { reason: "Task paused" });
				break;
			case "failed":
				this.context.state.status = "failed";
				this.emit("failed", { error: new Error("Task failed") });
				break;
			case "completed":
				this.context.state.status = "completed";
				this.emit("completed", { results: this.context.state.results });
				break;
		}
	}

	async execute(task: Task): Promise<ExecutionResult> {
		try {
			// 1. 初始化执行上下文
			this.context = await this.initializeContext(task);

			// 2. 初始化输出结构
			// 3. 获取工具和分析
			const availableTools = await this.toolExecutor.getAvailableTools();
			const analysis = await this.analyzeWithLLM(task, availableTools);

			const taskAnalysisHistory: TaskAnalysisHistory = {
				goal: this.context.goal,
				steps: analysis.plan.map((step) => ({
					id: step.id,
					type: step.type,
					content: step.content,
					tools: step.tools,
				})),
			};

			if (!this.context.taskAnalysisHistory) {
				this.context.taskAnalysisHistory = taskAnalysisHistory;
			} else {
				this.context.taskAnalysisHistory.steps = [
					...this.context.taskAnalysisHistory.steps,
					...taskAnalysisHistory.steps,
				];
			}

			// 3. 执行阶段
			for (const step of analysis.plan) {
				console.log(`\nExecuting step: ${step.id}`);

				// 检查是否暂停
				if (this.context.state.status === "paused") {
					console.log("Execution paused, waiting for resume...");
					await this.waitForResume();
				}

				// 更新状态
				this.context.state.step++;
				this.context.state.status = "running";
				console.log("Updated state:", this.context.state);

				// 发出步骤开始事件
				this.emit("step:started", { task: task, step });
				console.log("Step start event emitted");

				try {
					// 使用 LLM 执行步骤
					console.log("Executing step with LLM...");
					const result = await this.executeStepWithLLM(step, this.context);
					if (!result.success) {
						console.error(`Step execution failed: ${step.content}`);
						throw new Error(`Step ${step.content} failed`);
					}
					console.log("Step execution result:", result);
					await this.handleStepOutput(task, step, result);

					// 存储结果
					this.context.state.results.push(result.output);

					// 发出步骤完成事件
					this.emit("step:completed", { task, step, result: result.output });

					// 如果有下一步建议，添加到计划中
					if (result.nextStep) {
						console.log("Adding suggested next step to plan:", result.nextStep);
						analysis.plan.push(result.nextStep);
					}
				} catch (error) {
					console.error("Step execution error:", error);
					this.emit("step:failed", { step, error });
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
					content: `Task Reflection:\n${JSON.stringify(reflection, null, 2)}`,
					type: "reflection",
					metadata: {
						importance: Math.ceil(reflection.quality.score / 2),
						useCount: 0,
						lastAccessed: new Date().toISOString(),
						successRate: reflection.success ? 1.0 : 0.0,
						tags: [
							"reflection",
							...(reflection.success ? ["successful"] : ["failed"]),
							...(reflection.needsReplanning ? ["needs_replanning"] : []),
						],
						reflection: {
							success: reflection.success,
							quality: reflection.quality.score,
							strengths: reflection.quality.strengths,
							weaknesses: reflection.quality.weaknesses,
							improvements: reflection.improvements,
							learnings: reflection.learnings,
							needsReplanning: reflection.needsReplanning,
							replanningReason: reflection.replanningReason,
						},
					},
					relationships: {
						relatedTasks: [this.context?.task.id || ""],
						dependencies: this.context?.task.dependencies || [],
						concepts: reflection.learnings.map((l) => l.concept),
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

			await this.generateFinalOutput(task, result, reflection);

			console.log("\n=== Execution Completed ===");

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

	async retryStep(task: Task, stepId: string): Promise<void> {
		// 1. 获取步骤
		// const step = this.context?.state.steps.find((s) => s.id === stepId);
		// if (!step) throw new Error(`Step ${stepId} not found`);

		// 2. 重新执行步骤
		await this.execute(task);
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

	private async initializeContext(task: Task): Promise<ExecutionContext> {
		const state = await workspaceManager.getState();

		let memory: TaskMemory[] = [];
		try {
			const contextMemories =
				await this.memoryService.findContextMemories(task);
			memory = contextMemories || [];
		} catch (error) {
			console.error("[ExecutionAgent] Error fetching memories:", error);
			memory = [];
		}

		console.log("[ExecutionAgent] Found memories:", memory);

		// 检查是否存在现有上下文
		const existingContext = this.context;

		// 创建新的上下文，保留现有的分析历史（如果存在）
		const context: ExecutionContext = {
			task: task,
			goal: state.goal,
			projectId: state.projectId,
			taskSummary: state.taskSummary,
			memory,
			tools: {}, // 初始化为空对象
			state: {
				status: "pending" as TaskStatus,
				step: 0,
				results: [],
				startTime: Date.now(),
			},
			// 如果存在现有的分析历史，则保留它
			...(existingContext?.taskAnalysisHistory && {
				taskAnalysisHistory: existingContext.taskAnalysisHistory,
			}),
		};

		console.log("[ExecutionAgent] Initialized context:", context);
		return context;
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

	async storeExecutionMemory(data: {
		memory?: Partial<TaskMemory>;
	}): Promise<void> {
		if (!data.memory || !this.context) return;

		const memory: TaskMemory = {
			id: `memory-${Date.now()}`,
			type: data.memory.type || "reflection",
			content: data.memory.content || "",
			timestamp: new Date().toISOString(),
			taskContext: {
				taskId: this.context.task.id,
				taskGoal: this.context.goal,
				taskType: this.context.task.type,
				problemDomain: this.context.task.metadata?.domain || "general",
				toolsUsed: Object.keys(this.context.tools),
			},
			relationships: {
				relatedTasks: [this.context.task.id],
				dependencies: this.context.task.dependencies,
				concepts: data.memory.relationships?.concepts || [],
			},
			metadata: {
				importance: data.memory.metadata?.importance || 3,
				useCount: 0,
				lastAccessed: new Date().toISOString(),
				successRate: data.memory.metadata?.successRate || 1.0,
				tags: data.memory.metadata?.tags || [],
				reflection: data.memory.metadata?.reflection && {
					success: data.memory.metadata.reflection.success,
					quality: data.memory.metadata.reflection.quality,
					strengths: data.memory.metadata.reflection.strengths,
					weaknesses: data.memory.metadata.reflection.weaknesses,
					improvements: data.memory.metadata.reflection.improvements,
					learnings: data.memory.metadata.reflection.learnings,
					needsReplanning: data.memory.metadata.reflection.needsReplanning,
					replanningReason: data.memory.metadata.reflection.replanningReason,
				},
			},
		};

		await this.memoryService.storeMemory(memory);
	}

	private async analyzeWithLLM(
		task: Task,
		availableTools: Record<string, Tool>,
	) {
		try {
			// 获取相关任务的记忆
			const relatedMemories =
				await this.memoryService.findAnalysisMemories(task);
			console.log("[ExecutionAgent] Related memories:", relatedMemories);

			const taskAnalysisHistory = this.context?.taskAnalysisHistory;
			// 构建增强的分析提示
			const enhancedPrompt = ANALYSIS_PROMPT(
				task,
				Object.values(availableTools),
				relatedMemories || [],
				taskAnalysisHistory,
			);

			const response = await this.llmService.chat(
				[
					{
						role: "user",
						content: enhancedPrompt,
					},
				],
				{ model: "gpt-4o" },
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
		output: ExecutionStep;
		nextStep?: ExecutionStep;
	}> {
		console.log("\n=== Executing Step with LLM ===");

		const startTime = Date.now();
		const stepId = `step-${context.state.step}-${Date.now()}`;

		// 初始化 ExecutionStep
		const ExecutionStep: ExecutionStep = {
			id: stepId,
			taskId: context.task.id,
			type: step.type,
			content: step.content,
			timestamp: new Date().toISOString(),
			status: "running",
			expectedOutcome: step.expectedOutcome,
			metadata: {
				startTime,
				attempts: step.metadata?.attempts || 0,
			},
		};

		// 使用类型安全的方式获取工具映射
		const stepTools: Record<string, Tool> = step._toolsMap || {};
		delete step._toolsMap;
		context.tools = stepTools;

		const stepMemories = await this.memoryService.findStepMemories(step);
		try {
			// 构建上下文提示
			const contextPrompt = {
				goal: context.goal,
				task: {
					id: context.task.id,
					title: context.task.title,
					description: context.task.description,
					metadata: context.task.metadata,
				},
				currentStep: {
					content: step.content,
					status: step.status,
					type: step.type,
				},
				progress: {
					completedSteps: context.state.results.length,
					currentStepNumber: context.state.step,
					results: context.state.results,
				},
				relevantMemories: stepMemories,
			};

			// 构建工具函数定义
			const functions = Object.entries(stepTools).map(([id, tool]) => ({
				name: id,
				description: tool.description,
				parameters: tool.parameters,
			}));

			// 构建执行提示并调用 LLM
			const executionPrompt = EXECUTION_PROMPT(
				step.content,
				JSON.stringify(contextPrompt),
				functions.map((f) => f.name + ": " + f.description).join("\n"),
			);

			const response = await this.llmService.chat(
				[{ role: "user", content: executionPrompt }],
				{ functions, model: "gpt-4o-mini" },
			);

			// 存储 LLM 响应
			ExecutionStep.llmResponse = response.content;

			if (response.functionCall) {
				const { name, arguments: args } = response.functionCall;
				const tool = stepTools[name];

				if (!tool) throw new Error(`Tool ${name} not found`);

				// 检查缓存
				const cachedResult = this.toolCache.get(name, args);
				if (cachedResult) {
					ExecutionStep.functionCall = {
						name,
						arguments: args,
						result: cachedResult,
					};
					ExecutionStep.metadata = {
						...ExecutionStep.metadata,
						fromCache: true,
						endTime: Date.now(),
						duration: Date.now() - startTime,
					};
					ExecutionStep.status = "completed";
					ExecutionStep.tools = [name];

					return { success: true, output: ExecutionStep };
				}

				// 执行工具
				const result = await tool.execute(args);

				// 如果是文件操作决策
				if (result.type === "file_operation") {
					const projectId = context.projectId;
					const filePath = `${projectId}/output/${result.path}`;
					// 交给 OutputService 处理
					await this.outputService.handleFileOperation({
						operation: result.operation,
						path: filePath,
						content: result.content,
						metadata: {
							taskId: context.task.id,
							stepId: step.id,
							timestamp: result.timestamp,
						},
					});
				}

				// 缓存结果
				const expiresIn = this.getToolCacheExpiration(name);
				this.toolCache.set(name, args, result, expiresIn);

				ExecutionStep.functionCall = {
					name,
					arguments: args,
					result,
				};
				ExecutionStep.tools = [name];
				ExecutionStep.status = "completed";
			} else {
				// 处理纯文本响应
				ExecutionStep.status = "completed";
			}

			ExecutionStep.metadata = {
				...ExecutionStep.metadata,
				endTime: Date.now(),
				duration: Date.now() - startTime,
				fromCache: false,
			};

			// 在骤执行完成后立即存储记忆
			await this.storeStepMemory({
				memory: {
					type: "experience",
					content: `Executed step: ${step.content}\nResult: ${JSON.stringify(ExecutionStep.functionCall?.result || ExecutionStep.llmResponse)}`,
					taskContext: {
						taskId: context.task.id,
						taskGoal: context.goal,
						taskType: context.task.metadata?.type || "",
						problemDomain: context.task.metadata?.domain || "",
						toolsUsed: ExecutionStep.tools || [],
					},
					metadata: {
						importance: 3,
						tags: ["step_execution", step.type],
					},
				},
			});

			return { success: true, output: ExecutionStep };
		} catch (error) {
			ExecutionStep.status = "failed";
			ExecutionStep.metadata = {
				...ExecutionStep.metadata,
				endTime: Date.now(),
				duration: Date.now() - startTime,
				validation: {
					isValid: false,
					reason: error instanceof Error ? error.message : String(error),
				},
			};

			const attempts = (step.metadata?.attempts || 0) + 1;
			return {
				success: false,
				output: ExecutionStep,
				nextStep:
					attempts < 3
						? {
								...step,
								metadata: { ...step.metadata, attempts },
							}
						: undefined,
			};
		}
	}

	// 新增方法用于存储步骤记忆
	private async storeStepMemory(data: {
		memory: Partial<TaskMemory>;
	}): Promise<void> {
		console.log("[ExecutionAgent] Storing step memory:", data.memory);

		await this.memoryService.storeMemory({
			...data.memory,
			timestamp: new Date().toISOString(),
			relationships: {
				relatedTasks: [this.context?.task.id || ""],
				dependencies: this.context?.task.dependencies || [],
				concepts: [],
			},
		});
	}

	// 添加结果验证法
	private async validateResult(
		result: any,
		step: ExecutionStep,
		context: ExecutionContext,
	): Promise<{ isValid: boolean; reason?: string }> {
		// 本验证
		if (!result) {
			return { isValid: false, reason: "Empty result" };
		}

		// 使用 LLM 验证结果
		const validationPrompt = `
			Please validate the execution result:
			Step: ${step.content}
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
			enabled: true,
			ttl: 30 * 60 * 1000,
			maxSize: 100,
			toolSpecificTTL: {
				weather_location: 30 * 60 * 1000,
				weather_forecast: 30 * 60 * 1000,
				location_ip: 60 * 60 * 1000,
			},
			default: 5 * 60 * 1000,
		};

		return cacheConfig.toolSpecificTTL?.[toolId] || cacheConfig.default;
	}

	private async handleStepOutput(
		task: Task,
		step: ExecutionStep,
		result: any,
	): Promise<void> {
		if (!this.context) throw new Error("Context not initialized");

		// 将步骤结果转换为 ExecutionResult
		const stepResult: ExecutionResult = {
			success: true,
			output: [
				{
					content:
						typeof result === "string"
							? result
							: JSON.stringify(result, null, 2),
					type: step.type,
					toolUsed: step.tools?.[0] || "unknown",
					taskId: task.id,
					taskTitle: task.title,
				},
			],
			steps: [step],
			metrics: {
				duration: step.metadata?.duration || 0,
				toolsUsed: step.tools || [],
				memoryAccessed: this.context.memory.length,
			},
		};

		// 保存步骤输出
		await this.outputService.saveExecutionStep(
			this.context.projectId,
			this.context.state.step,
			stepResult,
		);
	}

	private async generateFinalOutput(
		task: Task,
		result: ExecutionResult,
		reflection: any,
	): Promise<void> {
		if (!this.context) throw new Error("Context not initialized");

		// 添加反思内容到结果
		const finalResult: ExecutionResult = {
			...result,
			output: [
				...result.output,
				{
					content: `# Execution Summary\n\n${reflection.summary || ""}`,
					type: "summary",
					toolUsed: "reflection",
				},
			],
		};

		// 保存最终输出和反思
		await this.outputService.saveFinalOutput(
			this.context.projectId,
			finalResult,
		);
	}
}

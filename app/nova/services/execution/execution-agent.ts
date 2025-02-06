import { EventEmitter } from "events";
import { type Task } from "../tasks/types";
import {
	type ExecutionContext,
	type ExecutionResult,
	type ExecutionEventType,
	type ExecutionEventListener,
	type ExecutionEventEmitter,
	ExecutionTask,
	ExecutionStep,
} from "./types";

import { TaskStatus } from "../tasks/types";

import { TaskManager } from "../tasks/manager";
import { MemoryService } from "../memory/types";
import { LLMService } from "@/app/services/llm/types";
import { OutputService } from "../output/types";
import { ExecutionAnalyzer } from "./execution-analyzer";
import { ExecutionExecutor } from "./execution-executor";
import { ExecutionContextManager } from "./execution-context";
import { ExecutionMemoryManager } from "./execution-memory-manager";
import { ExecutionOutputManager } from "./execution-output-manager";
import { ToolExecutor } from "./types";
import { toolExecutor } from "./tool-executor";
import { ModelPreference, ServiceManager } from "../service-manager";
import { BaseService } from "../base-service";

export class ExecutionAgent
	extends BaseService
	implements ExecutionEventEmitter
{
	private contextManager: ExecutionContextManager;
	private analyzer: ExecutionAnalyzer;
	private executor: ExecutionExecutor;
	private toolExecutor: ToolExecutor;
	private memoryManager: ExecutionMemoryManager;
	private outputManager: ExecutionOutputManager;

	constructor(
		serviceManager: ServiceManager,
		private memoryService: MemoryService,
		private llmService: LLMService,
		private taskManager: TaskManager,
		private outputService: OutputService,
		private modelPreference: ModelPreference,
	) {
		super(serviceManager);
		this.toolExecutor = toolExecutor;
		this.contextManager = new ExecutionContextManager();
		this.analyzer = new ExecutionAnalyzer(
			llmService,
			memoryService,
			this.contextManager,
		);
		this.memoryManager = new ExecutionMemoryManager(
			memoryService,
			modelPreference,
		);
		this.outputManager = new ExecutionOutputManager(outputService);
		this.executor = new ExecutionExecutor(
			serviceManager,
			llmService,
			this.toolExecutor,
			this.memoryManager,
			this.contextManager,
		);
	}

	public async initialize(): Promise<void> {
		console.log("[ExecutionAgent] Initializing...");
		await this.executor.initialize();
		await this.contextManager.initialize();
		this.setupEventListeners();
		this.emit("initialized");
	}

	private setupEventListeners(): void {
		// 监听任务状态变化
		this.taskManager.on("task:updated", async (task) => {
			const context = await this.contextManager.getContext();
			if (context?.tasks.current.id === task.id) {
				await this.handleTaskUpdate(task);
			}
		});

		// 监听执行器事件
		this.executor.on("step:started", (data) => {
			this.emit("step:started", data);
		});

		this.executor.on("step:completed", (data) => {
			this.emit("step:completed", data);
		});

		this.executor.on("step:failed", (data) => {
			this.emit("step:failed", data);
		});
	}

	private async handleTaskUpdate(task: Task): Promise<void> {
		const context = await this.contextManager.getContext();
		if (!context) return;

		console.log("[ExecutionAgent] Handling task update:", task.id);
		context.tasks.current = task;

		// 只处理来自内部执行的状态更新，避免重复触发
		if (!context.isExecuting) return;

		// 根据任务状态更新执行上下文
		switch (task.status as TaskStatus) {
			case "failed":
				context.state.status = "failed";
				context.isExecuting = false; // 标记执行结束
				await this.contextManager.updateContext(context.state);
				this.emit("execution:failed", {
					taskId: task.id,
					error: new Error("Task execution failed"),
					metadata: {
						timestamp: Date.now(),
						context: context.state,
					},
				});
				break;

			case "completed":
				context.state.status = "completed";
				context.isExecuting = false; // 标记执行结束
				await this.contextManager.updateContext(context.state);
				this.emit("execution:completed", {
					taskId: task.id,
					metadata: {
						duration: Date.now() - context.state.startTime!,
						results: context.state.taskExecutions[task.id].results,
					},
				});
				break;
		}
	}

	async execute(task: Task): Promise<ExecutionResult> {
		try {
			console.log("[ExecutionAgent] Starting execution for task:", task.id);

			this.emit("execution:started", {
				taskId: task.id,
				metadata: {
					startTime: Date.now(),
					attempts: 1,
					retryCount: 0,
				},
			});

			const context = await this.contextManager.getContext();
			if (!context) {
				throw new Error("Context not initialized");
			}

			// 使用 updateTasks 方法更新当前任务和历史
			await this.contextManager.updateTasks({
				current: task as ExecutionTask,
				history: !context.tasks.history.find((t) => t.id === task.id)
					? [...context.tasks.history, task as ExecutionTask]
					: context.tasks.history,
			});

			// 使用 updateTaskExecution 方法初始化任务执行状态
			if (!context.state.taskExecutions[task.id]) {
				await this.contextManager.updateTaskExecution(task.id, {
					steps: {
						completed: [],
						pending: [],
					},
					results: {},
				});
			}

			await this.contextManager.updateContext(context.state);

			// 在每个主要步骤添加错误处理和日志
			try {
				const availableTools = await this.executor.getAvailableTools();
				console.log("[ExecutionAgent] Available tools:", availableTools);

				const analysis = await this.analyzer.analyze(
					task,
					availableTools,
					context,
				);
				console.log("[ExecutionAgent] Task analysis completed:", analysis);

				// 更新任务执行状态中的待执行步骤
				context.state.taskExecutions[task.id].steps.pending = analysis.plan;

				console.log("context state", context);
				// 3. 执行步骤
				const results = await this.executor.executeSteps(
					analysis.plan,
					context,
				);

				// 4. 反思和总结
				const reflection = await this.analyzer.reflect(task, results);

				// 5. 存储反思记忆
				await this.memoryManager.storeExecutionMemory(reflection, context);

				// 6. 生成最终输出
				const taskExecution = context.state.taskExecutions[task.id];

				const result: ExecutionResult = {
					success: reflection.success,
					task,
					output: Object.values(taskExecution.results),
					steps: taskExecution.steps.completed,
				};

				await this.outputManager.generateFinalOutput(
					context.goal,
					task,
					result,
					reflection,
				);

				this.emit("execution:completed", {
					taskId: task.id,
					metadata: {
						duration: Date.now() - context.state.startTime!,
						result: result,
						reflection: reflection,
					},
				});

				return result;
			} catch (stepError) {
				console.error("[ExecutionAgent] Step execution failed:", {
					step: "analysis/execution",
					error: stepError,
					taskId: task.id,
					context: context?.state,
				});
				throw stepError;
			}
		} catch (error) {
			const context = await this.contextManager.getContext();
			console.error("[ExecutionAgent] Execution failed:", {
				error,
				errorStack: error instanceof Error ? error.stack : undefined,
				taskId: task.id,
				contextState: context?.state,
			});

			if (context) {
				context.state.status = "failed";
				if (context.state.taskExecutions[task.id]) {
					context.state.taskExecutions[task.id].error = error as Error;
				}
				await this.contextManager.updateContext(context.state);

				this.emit("execution:failed", {
					taskId: task.id,
					error: error as Error,
					metadata: {
						duration: Date.now() - context.state.startTime!,
						lastError: error instanceof Error ? error.message : String(error),
						errorStack: error instanceof Error ? error.stack : undefined,
					},
				});
			}
			throw error;
		}
	}

	private calculateMetrics(context: ExecutionContext) {
		const allResults = Object.values(context.state.taskExecutions).flatMap(
			(taskExec) => Object.values(taskExec.results),
		);

		return {
			duration: Date.now() - context.state.startTime!,
			toolsUsed: Array.from(
				new Set(
					allResults
						.filter((r) => r.type === "tool")
						.map((r) => r.toolUsed)
						.filter(Boolean),
				),
			),
			memoryAccessed: context.memory.length,
		};
	}

	// Public control methods
	async pause(reason?: string): Promise<void> {
		const context = await this.contextManager.getContext();
		if (context?.state.status === "executing") {
			context.state.status = "paused";
			await this.contextManager.updateContext(context.state);
			this.emit("execution:paused", { reason });
		}
	}

	async resume(): Promise<void> {
		const context = await this.contextManager.getContext();
		if (context?.state.status === "paused") {
			context.state.status = "executing";
			await this.contextManager.updateContext(context.state);
			this.emit("execution:started");
		}
	}
	async getStatus(): Promise<ExecutionContext | null> {
		return this.contextManager.getContext();
	}

	async retryStep(step: ExecutionStep): Promise<void> {
		const context = await this.contextManager.getContext();
		console.log("retry context", context);
		if (!context) {
			throw new Error("Cannot retry step: No execution context");
		}
		await this.executor.retryStep(step, context);
	}
}

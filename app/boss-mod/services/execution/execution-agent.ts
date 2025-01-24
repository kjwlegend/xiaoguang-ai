import { EventEmitter } from "events";
import { type Task } from "../tasks/types";
import {
	type ExecutionContext,
	type ExecutionResult,
	type ExecutionEventType,
	type ExecutionEventListener,
	type ExecutionEventEmitter,
	ExecutionTask,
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
import { ModelPreference } from "../service-manager";

export class ExecutionAgent
	extends EventEmitter
	implements ExecutionEventEmitter
{
	private context: ExecutionContext | null = null;
	private contextManager: ExecutionContextManager;
	private analyzer: ExecutionAnalyzer;
	private executor: ExecutionExecutor;
	private toolExecutor: ToolExecutor;
	private memoryManager: ExecutionMemoryManager;
	private outputManager: ExecutionOutputManager;

	constructor(
		private memoryService: MemoryService,
		private llmService: LLMService,
		private taskManager: TaskManager,
		private outputService: OutputService,
		private modelPreference: ModelPreference,
	) {
		super();
		this.toolExecutor = toolExecutor;
		this.contextManager = new ExecutionContextManager();
		this.analyzer = new ExecutionAnalyzer(llmService, memoryService);
		this.memoryManager = new ExecutionMemoryManager(
			memoryService,
			modelPreference,
		);
		this.outputManager = new ExecutionOutputManager(outputService);
		this.executor = new ExecutionExecutor(
			llmService,
			this.toolExecutor,
			this.memoryManager,
		);
	}

	public async initialize(): Promise<void> {
		console.log("[ExecutionAgent] Initializing...");
		this.context = null;
		await this.executor.initialize();
		await this.contextManager.initialize();

		this.setupEventListeners();
		this.emit("initialized");
	}

	private setupEventListeners(): void {
		// 监听任务状态变化
		this.taskManager.on("task:updated", (task) => {
			if (this.context?.tasks.current.id === task.id) {
				this.handleTaskUpdate(task);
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
		if (!this.context) return;

		console.log("[ExecutionAgent] Handling task update:", task.id);
		this.context.tasks.current = task;

		// 只处理来自内部执行的状态更新，避免重复触发
		if (!this.context.isExecuting) return;

		// 根据任务状态更新执行上下文
		switch (task.status as TaskStatus) {
			case "failed":
				this.context.state.status = "failed";
				this.context.isExecuting = false; // 标记执行结束
				this.emit("execution:failed", {
					taskId: task.id,
					error: new Error("Task execution failed"),
					metadata: {
						timestamp: Date.now(),
						context: this.context.state,
					},
				});
				break;

			case "completed":
				this.context.state.status = "completed";
				this.context.isExecuting = false; // 标记执行结束
				this.emit("execution:completed", {
					taskId: task.id,
					metadata: {
						duration: Date.now() - this.context.state.startTime!,
						results: this.context.state.taskExecutions[task.id].results,
					},
				});
				break;
		}
	}

	async execute(task: Task): Promise<ExecutionResult> {
		try {
			// 添加更详细的日志
			console.log("[ExecutionAgent] Starting execution for task:", task.id);

			this.emit("execution:started", {
				taskId: task.id,
				metadata: {
					startTime: Date.now(),
					attempts: 1,
					retryCount: 0,
				},
			});

			// 添加上下文初始化日志
			console.log("[ExecutionAgent] Initializing/updating context");
			if (!this.context) {
				this.context = await this.contextManager.initialize();
			}

			// 更新当前任务和历史
			this.context.tasks.current = task as ExecutionTask;
			if (!this.context.tasks.history.find((t) => t.id === task.id)) {
				this.context.tasks.history.push(task as ExecutionTask);
			}

			// 初始化任务执行状态
			if (!this.context.state.taskExecutions[task.id]) {
				this.context.state.taskExecutions[task.id] = {
					steps: {
						completed: [],
						pending: [],
					},
					results: {},
				};
			}

			// 在每个主要步骤添加错误处理和日志
			try {
				const availableTools = await this.executor.getAvailableTools();
				console.log("[ExecutionAgent] Available tools:", availableTools);

				const analysis = await this.analyzer.analyze(
					task,
					availableTools,
					this.context,
				);
				console.log("[ExecutionAgent] Task analysis completed:", analysis);

				// 更新任务执行状态中的待执行步骤
				this.context.state.taskExecutions[task.id].steps.pending =
					analysis.plan;

				console.log("context state", this.context);
				// 3. 执行步骤
				const results = await this.executor.executeSteps(
					analysis.plan,
					this.context,
				);

				// 4. 反思和总结
				const reflection = await this.analyzer.reflect(task, results);

				// 5. 存储反思记忆
				await this.memoryManager.storeExecutionMemory(reflection, this.context);

				// 6. 生成最终输出
				const taskExecution = this.context.state.taskExecutions[task.id];

				const result: ExecutionResult = {
					success: reflection.success,
					task,
					output: Object.values(taskExecution.results),
					steps: taskExecution.steps.completed,
				};

				await this.outputManager.generateFinalOutput(
					this.context.goal,
					task,
					result,
					reflection,
				);

				this.emit("execution:completed", {
					taskId: task.id,
					metadata: {
						duration: Date.now() - this.context.state.startTime!,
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
					context: this.context?.state,
				});
				throw stepError;
			}
		} catch (error) {
			// 增强错误日志
			console.error("[ExecutionAgent] Execution failed:", {
				error,
				errorStack: error instanceof Error ? error.stack : undefined,
				taskId: task.id,
				contextState: this.context?.state,
			});

			if (this.context) {
				this.context.state.status = "failed";
				if (this.context.state.taskExecutions[task.id]) {
					this.context.state.taskExecutions[task.id].error = error as Error;
				}

				this.emit("execution:failed", {
					taskId: task.id,
					error: error as Error,
					metadata: {
						duration: Date.now() - this.context.state.startTime!,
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
	pause(reason?: string): void {
		if (this.context?.state.status === "executing") {
			this.context.state.status = "paused";
			this.emit("execution:paused", { reason });
		}
	}

	resume(): void {
		if (this.context?.state.status === "paused") {
			this.context.state.status = "executing";
			this.emit("execution:started");
		}
	}

	getStatus(): ExecutionContext | null {
		return this.context;
	}
}

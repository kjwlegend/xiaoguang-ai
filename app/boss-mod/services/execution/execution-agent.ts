import { EventEmitter } from "events";
import { type Task } from "../tasks/types";
import {
	type ExecutionContext,
	type ExecutionResult,
	type ExecutionEventMap,
	type ExecutionEvent,
} from "./types";

import { TaskStatus } from "../tasks/types";

import { TaskManager } from "../tasks/manager";
import { MemoryService } from "../memory/types";
import { LLMService } from "@/app/services/llm/types";
import { OutputService } from "../output/types";
import { ExecutionAnalyzer } from "./execution-analyzer";
import { ExecutionExecutor } from "./execution-executor";
import { ExecutionMemoryManager } from "./execution-memory-manager";
import { ExecutionOutputManager } from "./execution-output-manager";
import { workspaceManager } from "../workspace/manager";
import { BaseTask } from "../../types";
import { ToolExecutor } from "./types";

export class ExecutionAgent extends EventEmitter {
	private context: ExecutionContext | null = null;
	private analyzer: ExecutionAnalyzer;
	private executor: ExecutionExecutor;
	private memoryManager: ExecutionMemoryManager;
	private outputManager: ExecutionOutputManager;

	constructor(
		private memoryService: MemoryService,
		private llmService: LLMService,
		private taskManager: TaskManager,
		private outputService: OutputService,
		private toolExecutor: ToolExecutor,
	) {
		super();
		this.analyzer = new ExecutionAnalyzer(llmService, memoryService);
		this.executor = new ExecutionExecutor(llmService, this.toolExecutor);
		this.memoryManager = new ExecutionMemoryManager(memoryService);
		this.outputManager = new ExecutionOutputManager(outputService);
	}

	public async initialize(): Promise<void> {
		console.log("[ExecutionAgent] Initializing...");
		this.context = null;
		await this.executor.initialize();
		this.setupEventListeners();
		this.emit("initialized");
	}

	private setupEventListeners(): void {
		// 监听任务状态变化
		this.taskManager.on("task:updated", (task) => {
			if (this.context?.task.id === task.id) {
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
		this.context.task = task;

		// 根据任务状态更新执行上下文
		switch (task.status as TaskStatus) {
			case "failed":
				this.context.state.status = "failed";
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
				this.emit("execution:completed", {
					taskId: task.id,
					metadata: {
						duration: Date.now() - this.context.state.startTime!,
						results: this.context.state.results,
					},
				});
				break;
		}
	}

	async execute(task: Task): Promise<ExecutionResult> {
		try {
			// 发送开始执行事件
			this.emit("execution:started", {
				taskId: task.id,
				metadata: {
					startTime: Date.now(),
					attempts: 1,
					retryCount: 0,
				},
			});

			// 1. 初始化执行上下文
			this.context = await this.initializeContext(task);

			// 2. 分析任务并获取执行计划
			const availableTools = await this.executor.getAvailableTools();
			const analysis = await this.analyzer.analyze(
				task,
				availableTools,
				this.context,
			);

			// 3. 执行步骤
			const results = await this.executor.executeSteps(
				analysis.plan,
				this.context,
			);

			// 4. 反思和总结
			const reflection = await this.analyzer.reflect(task, results);

			// 5. 存储记忆
			await this.memoryManager.storeExecutionMemory(reflection, this.context);

			// 6. 生成最终输出
			const result: ExecutionResult = {
				success: reflection.success,
				task: this.context.task,
				output: this.context.state.results,
				steps: analysis.plan,
				metrics: this.calculateMetrics(this.context),
			};

			await this.outputManager.generateFinalOutput(task, result, reflection);

			this.emit("complete", { result });
			return result;
		} catch (error) {
			console.error("[ExecutionAgent] Execution failed:", error);
			if (this.context) {
				this.context.state.status = "failed";
				this.context.state.error = error as Error;

				// 发送执行失败事件
				this.emit("execution:failed", {
					taskId: task.id,
					error: error as Error,
					metadata: {
						duration: Date.now() - this.context.state.startTime!,
						lastError: error instanceof Error ? error.message : String(error),
					},
				});
			}
			throw error;
		}
	}

	private async initializeContext(task: Task): Promise<ExecutionContext> {
		const state = await workspaceManager.getState();
		const memory = await this.memoryService.findContextMemories(
			task as BaseTask,
		);

		return {
			task,
			goal: state.goal,
			projectId: state.projectId,
			taskSummary: state.taskSummary,
			memory: memory || [],
			tools: {},
			state: {
				status: "ready",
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
			stepMetrics: context.state.results.map((r) => ({
				stepId: r.stepId,
				type: r.type,
				duration: r.duration,
				toolCalls: r.toolCalls,
				memoryAccesses: r.memoryAccesses,
				success: r.success,
			})),
		};
	}

	// Event typing
	on<E extends ExecutionEvent>(
		event: E,
		listener: (data: ExecutionEventMap[E]) => void,
	): this {
		return super.on(event, listener);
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

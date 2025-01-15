import { EventEmitter } from "events";
// 服务类型导入
import type { MemoryService } from "./memory/types";
import type { OutputService } from "./output/types";
import type { WorkspaceManager } from "./workspace/types";
import type { LLMService } from "../services/llm/types";

// 服务实现导入
import { memoryService } from "./memory";
import { storage } from "./storage/indexed-db";
import { workspaceManager } from "./workspace/manager";
import { outputService } from "./output";
import { llmService } from "../services/llm/service";

// 任务相关导入
import { TaskManager } from "./tasks/manager";
import { TaskQueue } from "./tasks/queue";
import { ExecutionAgent } from "./execution/agent";
import { PlanningService } from "./planning";

// 类型导入（用于类型注解）
import type { Task, TaskEventMap } from "./tasks/types";
import type { ExecutionMetadata } from "./execution/types";

export class ServiceManager extends EventEmitter {
	// 核心服务实例
	private _taskManager: TaskManager | null = null;
	private _taskQueue: TaskQueue | null = null;
	private _executionAgent: ExecutionAgent | null = null;
	private _planningService: PlanningService | null = null;

	// 只读服务实例
	private readonly memoryService: MemoryService = memoryService;
	private readonly workspaceManager: WorkspaceManager = workspaceManager;
	private readonly outputService: OutputService = outputService;
	private readonly llmService: LLMService = llmService;

	// 服务访问器
	get taskManager(): TaskManager {
		if (!this._taskManager) throw new Error("TaskManager not initialized");
		return this._taskManager;
	}

	get taskQueue(): TaskQueue {
		if (!this._taskQueue) throw new Error("TaskQueue not initialized");
		return this._taskQueue;
	}

	get executionAgent(): ExecutionAgent {
		if (!this._executionAgent)
			throw new Error("ExecutionAgent not initialized");
		return this._executionAgent;
	}

	get planningService(): PlanningService {
		if (!this._planningService)
			throw new Error("PlanningService not initialized");
		return this._planningService;
	}

	// 初始化所有服务
	async initialize(): Promise<void> {
		try {
			console.log("[ServiceManager] Initializing services...");

			// 1. 初始化 TaskManager
			this._taskManager = new TaskManager();
			await this._taskManager.initialize?.();

			// 2. 初始化 ExecutionAgent
			this._executionAgent = new ExecutionAgent(
				this.memoryService,
				this.llmService,
				this._taskManager,
				this.outputService,
			);
			await this._executionAgent.initialize?.();

			// 3. 初始化 TaskQueue
			this._taskQueue = new TaskQueue(this._taskManager, this._executionAgent);
			await this._taskQueue.initialize?.();

			// 4. 初始化 PlanningService
			this._planningService = new PlanningService(
				this.memoryService,
				this._taskManager,
				this.llmService,
				this.workspaceManager,
				this.outputService,
			);
			await this._planningService.initialize?.();

			// 设置服务间的事件监听
			this.setupEventListeners();

			console.log("[ServiceManager] All services initialized successfully");
			this.emit("initialized");
		} catch (error) {
			console.error("[ServiceManager] Initialization failed:", error);
			throw error;
		}
	}

	// 清理所有服务
	async cleanup(): Promise<void> {
		console.log("[ServiceManager] Cleaning up services...");

		// 清理各个服务
		await Promise.all([
			this._taskQueue?.clear(),
			this._taskManager?.clear(),
			this._executionAgent?.initialize?.(),
			this._planningService?.clear(),
		]);

		// 重置服务实例
		this._taskQueue = null;
		this._taskManager = null;
		this._executionAgent = null;
		this._planningService = null;

		console.log("[ServiceManager] Cleanup completed");
	}

	private setupEventListeners(): void {
		if (!this._taskManager || !this._taskQueue || !this._executionAgent) return;

		// TaskManager -> TaskQueue 事件转发
		this._taskManager.on("task:ready", (task: Task) => {
			this._taskQueue?.enqueue(task.id);
		});

		// TaskQueue -> ExecutionAgent 事件转发
		this._taskQueue.on(
			"execution:started",
			({
				taskId,
				metadata,
			}: {
				taskId: string;
				metadata: ExecutionMetadata;
			}) => {
				this._taskManager?.updateTaskStatus(taskId, "executing", metadata);
			},
		);

		// ExecutionAgent -> TaskManager 事件转发
		this._executionAgent.on(
			"execution:completed",
			({
				taskId,
				metadata,
			}: {
				taskId: string;
				metadata: ExecutionMetadata;
			}) => {
				this._taskManager?.updateTaskStatus(taskId, "completed", metadata);
			},
		);

		this._executionAgent.on(
			"execution:failed",
			({
				taskId,
				error,
				metadata,
			}: {
				taskId: string;
				error: Error;
				metadata: ExecutionMetadata;
			}) => {
				this._taskManager?.updateTaskStatus(taskId, "failed", {
					error: error.message,
					...metadata,
				});
			},
		);
	}
}

// 导出单例实例
export const serviceManager = new ServiceManager();

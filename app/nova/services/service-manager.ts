import { EventEmitter } from "events";
import { BaseService } from "./base-service";
// 服务类型导入
import type { MemoryService, TaskMemory } from "./memory/types";
import type { OutputService } from "./output/types";
import type { WorkspaceManager } from "./workspace/manager";

import { LLMService, ModelType } from "@/app/services/llm/types";
import { OpenAIService } from "@/app/services/llm/service";
// 服务实现导入
import { memoryService } from "./memory";
import { storage } from "./storage/indexed-db";
import { workspaceManager } from "./workspace/manager";
import { outputService } from "./output/service";

// 任务相关导入
import { TaskManager } from "./tasks/manager";
import { TaskQueue } from "./tasks/queue";
import { ExecutionAgent } from "./execution/execution-agent";
import { PlanningService } from "./planning/planning-service";

// 类型导入（用于类型注解）
import type { Task, TaskEventMap } from "./tasks/types";
import type { ExecutionMetadata } from "./tasks/types";
import { ClientLLMService } from "@/app/services/llm/client-service";
import { EVENTS } from "./planning/constants";
import { User } from "@/app/store";

export interface ModelPreference {
	planningModel: ModelType;
	memoryModel: ModelType;
	actionModel: ModelType;
}

// ServiceManager 配置接口
export interface ServiceManagerConfig {
	user: User;
	sessionId?: string; // 可选的会话ID，如果不提供会自动生成
}

// ServiceManager 状态接口
export interface ServiceState {
	user: User;
	sessionId: string;
}

export class ServiceManager extends EventEmitter {
	private state: ServiceState | null = null;

	// 核心服务实例
	private _taskManager: TaskManager | null = null;
	private _taskQueue: TaskQueue | null = null;
	private _executionAgent: ExecutionAgent | null = null;
	private _planningService: PlanningService | null = null;
	private _workspaceManager: WorkspaceManager | null = null;
	private _memoryService: MemoryService | null = null;

	// 只读服务实例
	private readonly outputService: OutputService = outputService;
	private readonly llmService: LLMService = new ClientLLMService();

	// 将 modelPreference 改为 static
	private static _modelPreference: ModelPreference = {
		planningModel: "gemini-2.0-flash-thinking-exp",
		memoryModel: "gpt-4o-mini",
		actionModel: "gpt-4o-mini",
	};

	// static getter
	static get modelPreference(): ModelPreference {
		return ServiceManager._modelPreference;
	}

	// static setter
	static setModelPreference(preference: Partial<ModelPreference>) {
		ServiceManager._modelPreference = {
			...ServiceManager._modelPreference,
			...preference,
		};
	}

	// 实例方法仍然保留，但是调用 static 方法
	setModelPreference(preference: Partial<ModelPreference>) {
		ServiceManager.setModelPreference(preference);
		this.emit("modelPreferenceChanged", ServiceManager._modelPreference);
		console.log("modelPreferenceChanged", ServiceManager._modelPreference);
	}

	get modelPreference(): ModelPreference {
		return ServiceManager.modelPreference;
	}

	// 状态访问器
	get currentState(): ServiceState {
		if (!this.state) throw new Error("ServiceManager not initialized");
		return this.state;
	}

	get sessionId(): string {
		return this.currentState.sessionId;
	}

	get user(): ServiceManagerConfig["user"] {
		return this.currentState.user;
	}

	// 服务访问器
	get taskManager(): TaskManager {
		if (!this._taskManager) throw new Error("TaskManager not initialized");
		return this._taskManager;
	}

	setSessionId(sessionId: string) {
		this.updateState({ sessionId });
	}
	setUser(user: User) {
		this.updateState({ user });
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

	get workspaceManager(): WorkspaceManager {
		if (!this._workspaceManager)
			throw new Error("WorkspaceManager not initialized");
		return this._workspaceManager;
	}

	get memoryService(): MemoryService {
		if (!this._memoryService) throw new Error("MemoryService not initialized");
		return this._memoryService;
	}

	async initialize(config: ServiceManagerConfig): Promise<void> {
		try {
			console.log("[ServiceManager] Initializing services...");

			console.log("[servicemanager] config", config);
			// 初始化状态
			this.state = {
				user: config.user,
				sessionId: config.sessionId || "",
			};
			await storage.setState("service-state", this.state);

			// 初始化各个服务，传入 this 作为 ServiceManager
			this._workspaceManager = workspaceManager;
			this._memoryService = memoryService;

			// 所有继承自 BaseService 的服务都传入 this
			this._taskManager = new TaskManager(this);

			this._executionAgent = new ExecutionAgent(
				this,
				this.memoryService,
				this.llmService,
				this._taskManager,
				this.outputService,
				this.modelPreference,
			);
			await this._executionAgent.initialize?.();

			this._taskQueue = new TaskQueue(
				this,
				this._taskManager,
				this._executionAgent,
			);

			// 4. 初始化 PlanningService
			this._planningService = new PlanningService(
				this,
				this.memoryService,
				this._taskManager,
				this._taskQueue,
				this.llmService,
			);

			// 设置服务间的事件监听
			this.setupEventListeners();

			console.log("[ServiceManager] All services initialized successfully");
			this.emit("initialized", this.state);
		} catch (error) {
			console.error("[ServiceManager] Initialization failed:", error);
			throw error;
		}
	}

	// 更新状态方法
	async updateState(newState: Partial<ServiceState>) {
		if (!this.state) throw new Error("ServiceManager not initialized");

		this.state = {
			...this.state,
			...newState,
		};

		await storage.setState("service-state", this.state);

		console.log("[ServiceManager] State updated:", this.state);

		this.emit("stateChanged", this.state);
	}

	// 重置会话
	resetSession() {
		const newSessionId = "";
		this.updateState({
			sessionId: newSessionId,
		});
		return newSessionId;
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
			this._workspaceManager?.clear(),
			this._memoryService?.clear(),
		]);

		// 清理本地存储
		if (typeof window !== "undefined") {
			localStorage.removeItem("planning_state");
			await storage.removeState("service-state");
		}

		// // 重置服务实例
		// this._taskQueue = null;
		// this._taskManager = null;
		// this._executionAgent = null;
		// this._planningService = null;

		console.log("[ServiceManager] Cleanup completed");
	}

	private setupEventListeners(): void {
		if (!this._taskManager || !this._taskQueue || !this._executionAgent) return;

		// 监听计划完成事件，初始化执行上下文
		this._planningService?.on(EVENTS.PLAN.COMPLETED, async (plan) => {
			this._executionAgent?.initialize();
			this._workspaceManager?.clear();
		});

		// TaskManager -> TaskQueue 事件转发
		this._taskManager.on("task:updated", (task: Task) => {
			if (task.status === "ready") {
				this._taskQueue?.enqueue(task.id);
			}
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

		this.memoryService.on("memoryAdded", async (memory: TaskMemory) => {
			const currentState = await this._workspaceManager?.getState();
			if (currentState) {
				await this._workspaceManager?.updateState({
					memories: [...currentState.memories, memory],
				});
			}
		});
	}
}

// 导出单例实例
export const serviceManager = new ServiceManager();

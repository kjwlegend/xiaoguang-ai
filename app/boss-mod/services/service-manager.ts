import { EventEmitter } from "events";
import { ExecutionAgent } from "./execution/agent";
import { PlanningService, Task } from "./planning";
import { TaskManager } from "./tasks/manager";
import { TaskQueueService, TaskQueueState } from "./tasks/queue";
import { MemoryServiceImpl } from "./memory";
import { IndexedDBStorage } from "./storage/indexed-db";
import { ClientLLMService } from "@/app/services/llm/client-service";
import type { LLMService } from "@/app/services/llm/types";
import { PlanningResult } from "../types";
import { WorkspaceManagerImpl, workspaceManager } from "./workspace/manager";
import { WorkspaceManager } from "./workspace/types";
import { OutputServiceImpl } from "./output/service";
import { OutputService } from "./output/types";

// 定义服务管理器的事件类型
interface ServiceManagerEvents {
	initialized: void;
	error: Error;
	taskUpdated: Task;
	taskCompleted: Task;
	taskFailed: { task: Task; error: Error };
	planCompleted: void;
	planFailed: Error;
	memoryUpdated: void;
	stateRestored: void;
	stateSaved: void;
	serviceError: { service: string; error: Error };
}

interface BaseEventEmitter {
	on(event: string, listener: (data: any) => void): unknown;
}

function isEventEmitter(obj: any): obj is BaseEventEmitter {
	return obj && typeof obj.on === "function";
}

export class ServiceManager extends EventEmitter {
	private static instance: ServiceManager;

	// 核心服务实例
	public readonly storage: IndexedDBStorage;
	public readonly llmService: LLMService;
	public readonly memoryService: MemoryServiceImpl;
	public readonly taskManager: TaskManager;
	public readonly executionAgent: ExecutionAgent;
	public readonly taskQueue: TaskQueueService;
	public readonly planningService: PlanningService;
	public readonly outputService: OutputService;

	private isInitialized = false;
	private serviceStatus: Record<string, boolean> = {};

	private constructor() {
		super();

		// 按照依赖顺序初始化
		this.storage = new IndexedDBStorage();
		this.llmService = new ClientLLMService();
		this.memoryService = new MemoryServiceImpl();
		this.taskManager = new TaskManager();
		this.outputService = new OutputServiceImpl();

		// 传入所有依赖的服务
		this.executionAgent = new ExecutionAgent(
			this.memoryService,
			this.llmService,
			this.taskManager,
			this.outputService,
		);

		this.taskQueue = new TaskQueueService(
			this.taskManager,
			this.executionAgent,
		);

		this.planningService = new PlanningService(
			this.memoryService,
			this.taskManager,
			this.executionAgent,
			this.taskQueue,
			this.llmService,
		);

		this.setupEventListeners();
	}

	// 获取单例实例
	public static getInstance(): ServiceManager {
		if (!ServiceManager.instance) {
			ServiceManager.instance = new ServiceManager();
		}
		return ServiceManager.instance;
	}

	private setupEventListeners(): void {
		// TaskManager 事件
		this.taskManager.on("taskAdded", (task: Task) => {
			this.emit("taskUpdated", task);
			this.updateServiceStatus("taskManager", true);
		});

		this.taskManager.on("taskUpdated", (task: Task) => {
			this.emit("taskUpdated", task);
			this.updateServiceStatus("taskManager", true);
		});

		this.taskManager.on("taskCompleted", (task: Task) => {
			this.emit("taskCompleted", task);
			this.updateServiceStatus("taskManager", true);
		});

		this.taskManager.on("taskFailed", (data: { task: Task; error: Error }) => {
			this.emit("taskFailed", data);
			this.updateServiceStatus("taskManager", false);
		});

		this.taskManager.on("cleared", () => {
			this.updateServiceStatus("taskManager", true);
		});

		// TaskQueue 事件
		this.taskQueue.on("taskCompleted", (task: Task) => {
			this.emit("taskCompleted", task);
			this.updateServiceStatus("taskQueue", true);
			this.checkPlanCompletion();
		});

		this.taskQueue.on("taskFailed", (data: { task: Task; error: Error }) => {
			this.emit("taskFailed", data);
			this.updateServiceStatus("taskQueue", false);
		});

		// ExecutionAgent 事件
		this.executionAgent.on("initialized", () => {
			this.updateServiceStatus("executionAgent", true);
		});

		this.executionAgent.on("error", (error: Error) => {
			this.emit("serviceError", { service: "executionAgent", error });
			this.updateServiceStatus("executionAgent", false);
		});

		// PlanningService 事件
		this.planningService.on("planCompleted", () => {
			this.emit("planCompleted", undefined);
			this.updateServiceStatus("planningService", true);
		});

		this.planningService.on("planFailed", (error: Error) => {
			this.emit("planFailed", error);
			this.updateServiceStatus("planningService", false);
		});

		// MemoryService 事件
		this.memoryService.on("memoryStored", () => {
			this.emit("memoryUpdated", undefined);
			this.updateServiceStatus("memoryService", true);
		});

		this.memoryService.on("memoryError", (error: Error) => {
			this.emit("serviceError", { service: "memoryService", error });
			this.updateServiceStatus("memoryService", false);
		});

		// Storage 事件
		this.storage.on("error", (error: Error) => {
			this.emit("serviceError", { service: "storage", error });
			this.updateServiceStatus("storage", false);
		});

		// 全局错误处理
		const handleServiceError = (service: string, error: Error) => {
			console.error(`[ServiceManager] ${service} error:`, error);
			this.emit("serviceError", { service, error });
			this.updateServiceStatus(service, false);
		};

		// 为每个服务添加错误处理
		[
			"taskManager",
			"taskQueue",
			"executionAgent",
			"planningService",
			"memoryService",
			"storage",
		].forEach((service) => {
			const serviceInstance = this[service as keyof ServiceManager];
			if (serviceInstance && isEventEmitter(serviceInstance)) {
				(serviceInstance as BaseEventEmitter).on("error", (error: Error) =>
					handleServiceError(service, error),
				);
			}
		});

		// 监听初始化完成事件
		const services = [
			"taskManager",
			"taskQueue",
			"executionAgent",
			"planningService",
			"memoryService",
		];

		let initializedCount = 0;
		const checkAllInitialized = () => {
			initializedCount++;
			if (initializedCount === services.length) {
				this.isInitialized = true;
				this.emit("initialized", undefined);
			}
		};

		services.forEach((service) => {
			const serviceInstance = this[service as keyof ServiceManager];
			if (serviceInstance && "on" in serviceInstance) {
				(serviceInstance as BaseEventEmitter).on(
					"initialized",
					checkAllInitialized,
				);
			}
		});
	}

	// 提供统一的初始化方法
	public async initialize(): Promise<void> {
		if (this.isInitialized) {
			return;
		}

		try {
			console.log("[ServiceManager] Initializing services...");

			// 按照依赖顺序初始化各个服务
			await this.initializeStorage();
			await this.initializeMemoryService();
			await this.initializeTaskManager();
			await this.initializeExecutionAgent();
			await this.initializeTaskQueue();
			await this.initializePlanningService();

			this.isInitialized = true;
			this.emit("initialized", undefined);
			console.log("[ServiceManager] All services initialized successfully");
		} catch (error) {
			console.error("[ServiceManager] Initialization failed:", error);
			this.emit("error", error as Error);
			throw error;
		}
	}

	private async initializeStorage(): Promise<void> {
		try {
			await this.storage.initDB?.();
			this.updateServiceStatus("storage", true);
		} catch (error) {
			this.handleServiceError("storage", error as Error);
		}
	}

	private async initializeMemoryService(): Promise<void> {
		try {
			// 初始化记忆服务
			await this.memoryService.initialize?.();
			this.updateServiceStatus("memoryService", true);
		} catch (error) {
			this.handleServiceError("memoryService", error as Error);
		}
	}

	private async initializeTaskManager(): Promise<void> {
		try {
			// 从存储恢复任务状态
			const savedTasks = await this.storage.getState("tasks");
			if (savedTasks) {
				this.taskManager.restoreTasks?.(savedTasks as Task[]);
			}
			this.updateServiceStatus("taskManager", true);
		} catch (error) {
			this.handleServiceError("taskManager", error as Error);
		}
	}

	private async initializeExecutionAgent(): Promise<void> {
		try {
			await this.executionAgent.initialize?.();
			this.updateServiceStatus("executionAgent", true);
		} catch (error) {
			this.handleServiceError("executionAgent", error as Error);
		}
	}

	private async initializeTaskQueue(): Promise<void> {
		try {
			// 恢复队列状态
			const queueState = await this.storage.getState("taskQueue");
			if (queueState) {
				this.taskQueue.restoreState?.(queueState as TaskQueueState);
			}
			this.updateServiceStatus("taskQueue", true);
		} catch (error) {
			this.handleServiceError("taskQueue", error as Error);
		}
	}

	private async initializePlanningService(): Promise<void> {
		try {
			const planningState = await this.storage.getState("planning");
			if (planningState) {
				this.planningService.restorePlan(planningState as PlanningResult);
			}
			this.updateServiceStatus("planningService", true);
		} catch (error) {
			this.handleServiceError("planningService", error as Error);
		}
	}

	// 状态管理方法
	private updateServiceStatus(service: string, status: boolean): void {
		this.serviceStatus[service] = status;
		this.checkSystemHealth();
	}

	private handleServiceError(service: string, error: Error): void {
		console.error(`[ServiceManager] ${service} error:`, error);
		this.updateServiceStatus(service, false);
		this.emit("serviceError", { service, error });
	}

	private checkSystemHealth(): void {
		const unhealthyServices = Object.entries(this.serviceStatus)
			.filter(([_, status]) => !status)
			.map(([service]) => service);

		if (unhealthyServices.length > 0) {
			console.warn("[ServiceManager] Unhealthy services:", unhealthyServices);
		}
	}

	// 检查计划完成状态
	private checkPlanCompletion(): void {
		const allTasks = this.taskManager.getAllTasks();
		const isCompleted = allTasks.every(
			(task) => task.status === "completed" || task.status === "rejected",
		);

		if (isCompleted) {
			this.emit("planCompleted", undefined);
		}
	}

	// 提供统一的清理方法
	public async cleanup(): Promise<void> {
		console.log("[ServiceManager] Cleaning up services...");

		try {
			// 按照依赖顺序反向清理
			await this.taskQueue.clear();
			await this.taskManager.clear();
			await this.planningService.clear();
			await this.memoryService.clear?.();

			// 保存状态到存储
			await this.saveState();

			console.log("[ServiceManager] Cleanup completed successfully");
		} catch (error) {
			console.error("[ServiceManager] Cleanup failed:", error);
			throw error;
		}
	}

	// 状态持久化
	private async saveState(): Promise<void> {
		try {
			// 保存各个服务的状态
			await this.storage.setState("tasks", this.taskManager.getAllTasks());
			await this.storage.setState("taskQueue", this.taskQueue.getStatus());
			await this.storage.setState(
				"planning",
				this.planningService.getPlanStatus().plan,
			);

			this.emit("stateSaved", undefined);
		} catch (error) {
			console.error("[ServiceManager] Failed to save state:", error);
			throw error;
		}
	}

	// 状态恢复
	public async restoreState(): Promise<void> {
		try {
			const tasks = await this.storage.getState("tasks");
			const queueState = await this.storage.getState("taskQueue");
			const planningState = await this.storage.getState("planning");

			if (tasks) this.taskManager.restoreTasks?.(tasks as Task[]);
			if (queueState)
				this.taskQueue.restoreState?.(queueState as TaskQueueState);
			if (planningState)
				this.planningService.restorePlan(planningState as PlanningResult);

			this.emit("stateRestored", undefined);
		} catch (error) {
			console.error("[ServiceManager] Failed to restore state:", error);
			throw error;
		}
	}

	// 公共方法：获取系统状态
	public getSystemStatus(): Record<string, boolean> {
		return { ...this.serviceStatus };
	}

	// 公共方法：检查服务是否就绪
	public isReady(): boolean {
		return (
			this.isInitialized && Object.values(this.serviceStatus).every(Boolean)
		);
	}

	// 事件类型声明
	on<E extends keyof ServiceManagerEvents>(
		event: E,
		listener: (data: ServiceManagerEvents[E]) => void,
	): this {
		return super.on(event, listener);
	}

	emit<E extends keyof ServiceManagerEvents>(
		event: E,
		data: ServiceManagerEvents[E],
	): boolean {
		return super.emit(event, data);
	}
}

// 导出单例实例
export const serviceManager = ServiceManager.getInstance();

import { EventEmitter } from "events";
import { ExecutionContext, ExecutionStep, ExecutionTask } from "./types";
import { TaskStatus } from "../tasks/types";
import { Tool } from "../tools/types";
import { TaskMemory } from "../memory/types";
import { workspaceManager } from "../workspace/manager";
import { storage } from "../storage/indexed-db";

interface ContextSnapshot {
	timestamp: number;
	state: ExecutionContext["state"];
	memory: TaskMemory[];
}

export class ExecutionContextManager extends EventEmitter {
	private context: ExecutionContext | null = null;
	private snapshots: Map<string, ContextSnapshot> = new Map();
	private readonly maxSnapshots = 10;

	constructor() {
		super();
	}

	private async persistContext(context: ExecutionContext): Promise<void> {
		try {
			const contextKey = `context`;
			await storage.setState(contextKey, context);
		} catch (error) {
			console.error(
				"[ExecutionContextManager] Failed to persist context:",
				error,
			);
			this.emit("context:persistFailed", { error });
		}
	}

	private async loadPersistedContext(): Promise<ExecutionContext | null> {
		try {
			const contextKey = `context`;
			const persisted = await storage.getState<ExecutionContext>(contextKey);
			return persisted;
		} catch (error) {
			console.error("[ExecutionContextManager] Failed to load context:", error);
			this.emit("context:loadFailed", { error });
			return null;
		}
	}

	async initialize(): Promise<ExecutionContext> {
		const workspace = await workspaceManager.getState();

		// 尝试加载持久化的上下文
		const persistedContext = await this.loadPersistedContext();

		if (persistedContext) {
			// 检查 goal 是否发生变化
			if (persistedContext.goal !== workspace.goal) {
				// goal 已变更，使用新的 workspace 数据创建上下文
				this.context = {
					...persistedContext, // 保留其他持久化数据
					goal: workspace.goal,
					projectId: workspace.projectId,
					taskSummary: workspace.taskSummary,
					constraints: workspace.constraints,
					// 重置执行相关状态
					isExecuting: false,
					tasks: {
						current: {} as ExecutionTask,
						history: [], // 可以选择是否保留历史记录
					},
					state: {
						status: "pending",
						startTime: Date.now(),
						taskExecutions: {},
					},
				};

				// 持久化更新后的上下文
				await this.persistContext(this.context);
				this.emit("context:updated", {
					previous: persistedContext,
					current: this.context,
					reason: "goal_changed",
				});
			} else {
				// goal 未变化，使用持久化的上下文
				this.context = persistedContext;
				this.emit("context:loaded", this.context);
			}
			return this.context;
		}

		// 如果没有持久化的上下文，创建新的
		this.context = {
			goal: workspace.goal,
			projectId: workspace.projectId,
			taskSummary: workspace.taskSummary,
			constraints: workspace.constraints,
			isExecuting: false,
			tasks: {
				current: {} as ExecutionTask,
				history: [],
			},
			state: {
				status: "pending",
				startTime: Date.now(),
				taskExecutions: {},
			},
			tools: {},
			memory: [],
		};

		// 持久化新创建的上下文
		await this.persistContext(this.context);
		this.emit("context:initialized", this.context);
		return this.context;
	}

	async updateContext(
		updates: Partial<ExecutionContext["state"]>,
	): Promise<void> {
		if (!this.context) {
			throw new Error("Context not initialized");
		}

		const previousState = { ...this.context.state };
		this.context.state = { ...this.context.state, ...updates };

		// 持久化更新后的状态
		await this.persistContext(this.context);

		this.emit("context:stateChanged", {
			previous: previousState,
			current: this.context.state,
		});
	}

	// 添加新方法用于更新特定部分的上下文
	async updateTaskExecution(taskId: string, updates: any): Promise<void> {
		if (!this.context) {
			throw new Error("Context not initialized");
		}

		this.context.state.taskExecutions[taskId] = {
			...this.context.state.taskExecutions[taskId],
			...updates,
		};

		await this.persistContext(this.context);
	}

	async updateTasks(updates: any): Promise<void> {
		if (!this.context) {
			throw new Error("Context not initialized");
		}

		this.context.tasks = { ...this.context.tasks, ...updates };
		await this.persistContext(this.context);
	}

	async updateStepResult(
		taskId: string,
		stepId: string,
		result: any,
	): Promise<void> {
		if (!this.context) {
			throw new Error("Context not initialized");
		}

		this.context.state.taskExecutions[taskId].results[stepId] = result;
		await this.persistContext(this.context);
	}

	async addStepToCompleted(taskId: string, step: ExecutionStep): Promise<void> {
		if (!this.context) {
			throw new Error("Context not initialized");
		}

		const taskExecution = this.context.state.taskExecutions[taskId];
		taskExecution.steps.completed.push(step);
		taskExecution.steps.pending = taskExecution.steps.pending.filter(
			(s) => s.id !== step.id,
		);

		await this.persistContext(this.context);
	}

	addTools(tools: Record<string, Tool>): void {
		if (!this.context) {
			throw new Error("Context not initialized");
		}

		this.context.tools = { ...this.context.tools, ...tools };
		this.emit("context:toolsUpdated", this.context.tools);
	}

	addMemory(memory: TaskMemory): void {
		if (!this.context) {
			throw new Error("Context not initialized");
		}

		this.context.memory.push(memory);
		this.emit("context:memoryAdded", memory);
	}

	createSnapshot(id: string = Date.now().toString()): string {
		if (!this.context) {
			throw new Error("Context not initialized");
		}

		const snapshot: ContextSnapshot = {
			timestamp: Date.now(),
			state: { ...this.context.state },
			memory: [...this.context.memory],
		};

		this.snapshots.set(id, snapshot);
		this.pruneSnapshots();

		this.emit("context:snapshotCreated", { id, snapshot });
		return id;
	}

	restoreSnapshot(id: string): void {
		const snapshot = this.snapshots.get(id);
		if (!snapshot || !this.context) {
			throw new Error("Snapshot not found or context not initialized");
		}

		const previousState = { ...this.context.state };
		this.context.state = { ...snapshot.state };
		this.context.memory = [...snapshot.memory];

		this.emit("context:snapshotRestored", {
			id,
			previous: previousState,
			current: this.context.state,
		});
	}

	async getContext(): Promise<ExecutionContext | null> {
		return this.context;
	}

	getState(): ExecutionContext["state"] | null {
		return this.context?.state || null;
	}

	getMemory(): TaskMemory[] {
		return this.context?.memory || [];
	}

	async reset(): Promise<void> {
		if (this.context) {
			const contextKey = `context:${this.context.projectId}`;
			await storage.removeState(contextKey);
		}

		const previousContext = this.context;
		this.context = null;
		this.snapshots.clear();
		this.emit("context:reset", { previous: previousContext });
	}

	validate(): boolean {
		if (!this.context) {
			return false;
		}

		const validations = [
			!!this.context.goal,
			!!this.context.projectId,
			!!this.context.state,
			Array.isArray(this.context.memory),
			!!this.context.tasks,
		];

		return validations.every(Boolean);
	}

	private pruneSnapshots(): void {
		const snapshotIds = Array.from(this.snapshots.keys());
		if (snapshotIds.length > this.maxSnapshots) {
			const idsToRemove = snapshotIds.slice(
				0,
				snapshotIds.length - this.maxSnapshots,
			);
			idsToRemove.forEach((id) => this.snapshots.delete(id));
		}
	}

	// Event typing
	on(
		event: "context:initialized",
		listener: (context: ExecutionContext) => void,
	): this;
	on(
		event: "context:stateChanged",
		listener: (data: {
			previous: ExecutionContext["state"];
			current: ExecutionContext["state"];
		}) => void,
	): this;
	on(
		event: "context:toolsUpdated",
		listener: (tools: Record<string, Tool>) => void,
	): this;
	on(
		event: "context:memoryAdded",
		listener: (memory: TaskMemory) => void,
	): this;
	on(
		event: "context:snapshotCreated",
		listener: (data: { id: string; snapshot: ContextSnapshot }) => void,
	): this;
	on(
		event: "context:snapshotRestored",
		listener: (data: {
			id: string;
			previous: ExecutionContext["state"];
			current: ExecutionContext["state"];
		}) => void,
	): this;
	on(
		event: "context:reset",
		listener: (data: { previous: ExecutionContext | null }) => void,
	): this;
	on(event: string, listener: (...args: any[]) => void): this {
		return super.on(event, listener);
	}
}

import { EventEmitter } from "events";
import { ExecutionContext, ExecutionStep, ExecutionTask } from "./types";
import { TaskStatus } from "../tasks/types";
import { Tool } from "../tools/types";
import { TaskMemory } from "../memory/types";
import { workspaceManager } from "../workspace/manager";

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

	async initialize(): Promise<ExecutionContext> {
		const workspace = await workspaceManager.getState();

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

		this.emit("context:initialized", this.context);
		return this.context;
	}

	updateContext(updates: Partial<ExecutionContext["state"]>): void {
		if (!this.context) {
			throw new Error("Context not initialized");
		}

		const previousState = { ...this.context.state };
		this.context.state = { ...this.context.state, ...updates };

		this.emit("context:stateChanged", {
			previous: previousState,
			current: this.context.state,
		});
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

	getContext(): ExecutionContext | null {
		return this.context;
	}

	getState(): ExecutionContext["state"] | null {
		return this.context?.state || null;
	}

	getMemory(): TaskMemory[] {
		return this.context?.memory || [];
	}

	reset(): void {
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

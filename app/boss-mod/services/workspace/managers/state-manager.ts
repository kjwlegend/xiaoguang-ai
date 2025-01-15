import type {
	IWorkspaceStateManager,
	WorkspaceState,
	IWorkspaceEventManager,
} from "../types";
import { storage } from "../../storage/indexed-db";

const STORAGE_KEY = "workspace-state";

export class WorkspaceStateManager implements IWorkspaceStateManager {
	private state: WorkspaceState;
	private isDirtyFlag = false;

	constructor(
		private eventManager: IWorkspaceEventManager,
		initialState: WorkspaceState,
	) {
		this.state = initialState;
	}

	async getState(): Promise<WorkspaceState> {
		return this.state;
	}

	async updateState(updates: Partial<WorkspaceState>): Promise<void> {
		if (!this.hasChanges(updates)) return;

		const oldState = { ...this.state };
		this.state = { ...this.state, ...updates };

		if (this.validateState(this.state)) {
			this.isDirtyFlag = true;
			await this.saveState();
			this.eventManager.emit("state:updated", this.state);
		} else {
			this.state = oldState;
			throw new Error("Invalid state update");
		}
	}

	async resetState(): Promise<void> {
		const initialState: WorkspaceState = {
			goal: "",
			status: "thinking",
			projectId: "",
			taskSummary: "",
			thoughts: [],
			memories: [],
			actions: [],
			files: [],
			metadata: {},
		};

		await this.updateState(initialState);
		this.eventManager.emit("state:reset", undefined);
	}

	validateState(state: Partial<WorkspaceState>): boolean {
		// 基本验证
		if (
			state.status &&
			!["thinking", "executing", "paused", "completed", "failed"].includes(
				state.status,
			)
		) {
			return false;
		}

		// 数组验证
		if (state.thoughts && !Array.isArray(state.thoughts)) return false;
		if (state.memories && !Array.isArray(state.memories)) return false;
		if (state.actions && !Array.isArray(state.actions)) return false;
		if (state.files && !Array.isArray(state.files)) return false;

		return true;
	}

	async saveState(): Promise<void> {
		if (!this.isDirtyFlag) return;

		try {
			await storage.setState(STORAGE_KEY, this.state);
			this.isDirtyFlag = false;
		} catch (error) {
			console.error("[WorkspaceStateManager] Failed to save state:", error);
			throw error;
		}
	}

	async loadState(): Promise<void> {
		try {
			const savedState = await storage.getState<WorkspaceState>(STORAGE_KEY);
			if (savedState && this.validateState(savedState)) {
				this.state = savedState;
				this.eventManager.emit("state:updated", this.state);
			}
		} catch (error) {
			console.error("[WorkspaceStateManager] Failed to load state:", error);
			throw error;
		}
	}

	isDirty(): boolean {
		return this.isDirtyFlag;
	}

	hasChanges(updates: Partial<WorkspaceState>): boolean {
		return Object.entries(updates).some(([key, value]) => {
			const currentValue = this.state[key as keyof WorkspaceState];
			return JSON.stringify(value) !== JSON.stringify(currentValue);
		});
	}
}

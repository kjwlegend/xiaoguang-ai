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
		this.loadState();
	}

	async getState(): Promise<WorkspaceState> {
		return this.state;
	}

	async updateState(updates: Partial<WorkspaceState>): Promise<void> {
		if (!this.hasChanges(updates)) return;

		const oldState = { ...this.state };

		// 深度合并状态
		this.state = this.deepMerge(this.state, updates);

		if (this.validateState(this.state)) {
			this.isDirtyFlag = true;
			await this.saveState();
			this.eventManager.emit("state:updated", this.state);
		} else {
			this.state = oldState;
			throw new Error("Invalid state update");
		}
	}

	private deepMerge<T>(target: T, source: Partial<T>): T {
		if (!source) return target;

		const result = { ...target };

		Object.keys(source).forEach((key) => {
			const targetValue = (result as any)[key];
			const sourceValue = (source as any)[key];

			if (Array.isArray(sourceValue)) {
				// 处理数组
				(result as any)[key] = sourceValue.map((item, index) => {
					if (targetValue?.[index] && typeof item === "object") {
						return this.deepMerge(targetValue[index], item);
					}
					return item;
				});
			} else if (sourceValue && typeof sourceValue === "object") {
				// 处理嵌套对象
				(result as any)[key] = this.deepMerge(targetValue || {}, sourceValue);
			} else {
				// 处理基本类型
				(result as any)[key] = sourceValue;
			}
		});

		return result;
	}

	async resetState(): Promise<void> {
		const initialState: WorkspaceState = {
			goal: "",
			status: "thinking",
			projectId: "",
			taskSummary: "",
			constraints: {},
			thoughts: [],
			memories: [],
			actions: [],
			files: [],
			metadata: {},
			currentPlan: undefined,
			dailyUsage: 0,
			lastUpdateDate: new Date().toISOString(),
		};

		await this.updateState(initialState);
		this.eventManager.emit("state:reset", undefined);
	}

	async resetDailyUsage(): Promise<void> {
		const today = new Date().toISOString().split("T")[0];
		await this.updateState({ dailyUsage: 0, lastUpdateDate: today });
	}

	async incrementDailyUsage(amount: number): Promise<void> {
		const today = new Date().toISOString().split("T")[0];
		await this.updateState({ dailyUsage: amount, lastUpdateDate: today });
	}

	async getDailyUsage(): Promise<number> {
		const today = new Date().toISOString().split("T")[0];
		const state = await this.getState();
		if (state.lastUpdateDate !== today) {
			await this.resetDailyUsage();
		}
		return state.dailyUsage;
	}

	validateState(state: Partial<WorkspaceState>): boolean {
		console.log("[WorkspaceStateManager] Validating state:", state);

		// 基本验证
		if (
			state.status &&
			!["thinking", "executing", "paused", "completed", "failed"].includes(
				state.status,
			)
		) {
			console.warn("[WorkspaceStateManager] Invalid status:", state.status);
			return false;
		}

		// 数组验证
		if (state.thoughts && !Array.isArray(state.thoughts)) {
			console.warn(
				"[WorkspaceStateManager] thoughts is not an array:",
				state.thoughts,
			);
			return false;
		}
		if (state.memories && !Array.isArray(state.memories)) {
			console.warn(
				"[WorkspaceStateManager] memories is not an array:",
				state.memories,
			);
			return false;
		}
		if (state.actions && !Array.isArray(state.actions)) {
			console.warn(
				"[WorkspaceStateManager] actions is not an array:",
				state.actions,
			);
			return false;
		}
		if (state.files && !Array.isArray(state.files)) {
			console.warn(
				"[WorkspaceStateManager] files is not an array:",
				state.files,
			);
			return false;
		}

		console.log("[WorkspaceStateManager] State validation passed");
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

import type { WorkspaceState } from "./state";

export interface IWorkspaceStateManager {
	// 状态操作
	getState(): Promise<WorkspaceState>;
	updateState(updates: Partial<WorkspaceState>): Promise<void>;
	resetState(): Promise<void>;

	// 状态验证
	validateState(state: Partial<WorkspaceState>): boolean;

	// 持久化
	saveState(): Promise<void>;
	loadState(): Promise<void>;

	// 工具方法
	isDirty(): boolean;
	hasChanges(updates: Partial<WorkspaceState>): boolean;
}

import {
	type ThoughtNode,
	type TaskMemory,
	type ActionNode,
} from "../../types";

export interface WorkspaceState {
	thoughts: ThoughtNode[];
	memories: TaskMemory[];
	actions: ActionNode[];
	files: {
		path: string;
		type: string;
		size: number;
		lastModified: number;
	}[];
}

export interface WorkspaceManager {
	// 状态管理
	getState(): Promise<WorkspaceState>;
	updateState(updates: Partial<WorkspaceState>): Promise<void>;

	// 文件管理
	saveFile(path: string, content: string): Promise<void>;
	readFile(path: string): Promise<string>;
	listFiles(): Promise<string[]>;

	// 清理
	clear(): Promise<void>;
}

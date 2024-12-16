import { type TaskMemory, type ActionNode } from "../../types";

import { ThoughtNode } from "@/app/boss-mod/types";

export interface WorkspaceState {
	goal: string;
	status: "thinking" | "executing" | "completed" | "failed";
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

export interface WorkspaceEvents {
	"state:updated": (state: WorkspaceState) => void;
	"file:saved": (path: string) => void;
	"file:deleted": (path: string) => void;
	"memory:added": (memory: TaskMemory) => void;
	"memory:updated": (memory: TaskMemory) => void;
	"memory:cleared": void;
	cleared: void;
}

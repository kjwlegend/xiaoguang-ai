import { ThoughtNode } from "@/app/boss-mod/types";
import { TaskMemory } from "../../memory/types";
import { ActionNode } from "../../execution/types";
import { FileNode } from "@/app/boss-mod/components/output/FileTree";
import type { FileMetadata } from "../../storage/types";
import { PlanningResult } from "../../planning/types";

export type WorkspaceStatus =
	| "thinking"
	| "executing"
	| "paused"
	| "completed"
	| "failed";

// 核心状态
export interface WorkspaceCoreState {
	goal: string;
	status: WorkspaceStatus;
	projectId: string;
	taskSummary: string;
	currentPlan?: PlanningResult;
}

// 内容状态
export interface WorkspaceContentState {
	thoughts: ThoughtNode[];
	memories: TaskMemory[];
	actions: ActionNode[];
}

// 文件状态
export interface WorkspaceFileState {
	files: FileNode[];
	metadata: Record<string, FileMetadata>;
}

// 完整工作区状态
export interface WorkspaceState
	extends WorkspaceCoreState,
		WorkspaceContentState,
		WorkspaceFileState {}

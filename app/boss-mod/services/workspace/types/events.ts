import type { WorkspaceState } from "./state";
import type { StoredFile } from "../../storage/types";

import { TaskMemory } from "../../memory/types";

export interface WorkspaceEventMap {
	// 状态事件
	"state:updated": WorkspaceState;
	"state:reset": void;

	// 记忆事件
	"memory:added": TaskMemory;
	"memory:updated": TaskMemory;
	"memory:cleared": void;

	// 文件事件
	"file:saved": StoredFile;
	"file:deleted": string;
	"file:updated": StoredFile[];

	// 工作区事件
	"workspace:initialized": void;
	"workspace:cleared": void;
	"workspace:error": Error;
}

export type WorkspaceEventType = keyof WorkspaceEventMap;

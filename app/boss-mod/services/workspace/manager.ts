import { type WorkspaceManager, type WorkspaceState } from "./types";
import { storage } from "../storage/indexed-db";
import { EventEmitter } from "events";

const WORKSPACE_NAMESPACE = "workspace";
const STATE_KEY = "current-state";

interface WorkspaceEvents {
	"state:updated": (state: WorkspaceState) => void;
	"file:saved": (path: string) => void;
	"file:deleted": (path: string) => void;
	cleared: () => void;
}

export class WorkspaceManagerImpl
	extends EventEmitter
	implements WorkspaceManager
{
	private state: WorkspaceState = {
		thoughts: [],
		memories: [],
		actions: [],
		files: [],
	};

	constructor() {
		super();
		this.loadInitialState().catch(console.error);
	}

	private async loadInitialState() {
		try {
			const savedState = await storage.getState<WorkspaceState>(STATE_KEY, {
				namespace: WORKSPACE_NAMESPACE,
			});

			if (savedState) {
				this.state = savedState;
				this.emit("state:updated", this.state);
			}
		} catch (error) {
			console.error("Failed to load workspace state:", error);
		}
	}

	async getState(): Promise<WorkspaceState> {
		return this.state;
	}

	async updateState(updates: Partial<WorkspaceState>): Promise<void> {
		// 使用事务确保状态更新的原子性
		await storage.transaction(async () => {
			// 更新内存中的状态
			this.state = {
				...this.state,
				...updates,
				// 确保数组是新的引用
				thoughts: [...(updates.thoughts || this.state.thoughts)],
				memories: [...(updates.memories || this.state.memories)],
				actions: [...(updates.actions || this.state.actions)],
				files: [...(updates.files || this.state.files)],
			};

			// 持久化到存储
			await storage.setState(STATE_KEY, this.state, {
				namespace: WORKSPACE_NAMESPACE,
			});

			// 触发更新事件
			this.emit("state:updated", this.state);
		});
	}

	async saveFile(path: string, content: string): Promise<void> {
		await storage.transaction(async () => {
			// 保存文件内容
			await storage.saveFile(`${WORKSPACE_NAMESPACE}/${path}`, content);

			// 更新文件列表
			const fileInfo = {
				path,
				type: this.getFileType(path),
				size: new Blob([content]).size,
				lastModified: Date.now(),
			};

			const existingFileIndex = this.state.files.findIndex(
				(f) => f.path === path,
			);
			const newFiles = [...this.state.files];

			if (existingFileIndex >= 0) {
				newFiles[existingFileIndex] = fileInfo;
			} else {
				newFiles.push(fileInfo);
			}

			// 更新状态
			await this.updateState({ files: newFiles });

			// 触发事件
			this.emit("file:saved", path);
		});
	}

	async readFile(path: string): Promise<string> {
		const content = await storage.readFile(`${WORKSPACE_NAMESPACE}/${path}`);
		if (typeof content !== "string") {
			throw new Error(`File ${path} is not a text file`);
		}
		return content;
	}

	async listFiles(): Promise<string[]> {
		return this.state.files.map((f) => f.path);
	}

	async clear(): Promise<void> {
		await storage.transaction(async () => {
			// 清理所有工作区数据
			await storage.clear(WORKSPACE_NAMESPACE);

			// 重置状态
			this.state = {
				thoughts: [],
				memories: [],
				actions: [],
				files: [],
			};

			// 触发事件
			this.emit("cleared");
			this.emit("state:updated", this.state);
		});
	}

	// 工具方法
	private getFileType(path: string): string {
		const extension = path.split(".").pop()?.toLowerCase() || "";
		const typeMap: Record<string, string> = {
			md: "markdown",
			json: "json",
			ts: "typescript",
			tsx: "typescript",
			js: "javascript",
			jsx: "javascript",
			txt: "text",
		};
		return typeMap[extension] || "unknown";
	}

	// 类型安全的事件监听器
	on<E extends keyof WorkspaceEvents>(
		event: E,
		listener: WorkspaceEvents[E],
	): this {
		return super.on(event, listener);
	}

	off<E extends keyof WorkspaceEvents>(
		event: E,
		listener: WorkspaceEvents[E],
	): this {
		return super.off(event, listener);
	}
}

// 导出单例
export const workspaceManager = new WorkspaceManagerImpl();

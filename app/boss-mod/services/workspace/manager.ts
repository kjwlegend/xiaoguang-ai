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
			console.log("[WorkspaceManager] Loading initial state...");
			const savedState = await storage.getState<WorkspaceState>(STATE_KEY);

			if (savedState) {
				console.log("[WorkspaceManager] Found saved state:", savedState);
				this.state = savedState;
				this.emit("state:updated", this.state);
			} else {
				console.log("[WorkspaceManager] No saved state found");
			}
		} catch (error) {
			console.error("Failed to load workspace state:", error);
		}
	}

	async getState(): Promise<WorkspaceState> {
		return this.state;
	}

	async updateState(updates: Partial<WorkspaceState>): Promise<void> {
		console.log("[WorkspaceManager] Updating state with:", updates);

		await storage.transaction(async () => {
			this.state = {
				...this.state,
				...updates,
				thoughts: [...(updates.thoughts || this.state.thoughts)],
				memories: [...(updates.memories || this.state.memories)],
				actions: [...(updates.actions || this.state.actions)],
				files: [...(updates.files || this.state.files)],
			};

			// 持久化到存储
			await storage.setState(STATE_KEY, this.state);
			console.log("[WorkspaceManager] State updated and persisted");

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
		console.log("[WorkspaceManager] Starting workspace clear...");

		try {
			await storage.transaction(async () => {
				// 1. 清理所有工作区数据
				console.log(
					"[WorkspaceManager] Clearing storage namespace:",
					WORKSPACE_NAMESPACE,
				);
				await storage.clear(WORKSPACE_NAMESPACE);

				// 2. 重置内存中的状态
				console.log("[WorkspaceManager] Resetting in-memory state");
				this.state = {
					thoughts: [],
					memories: [],
					actions: [],
					files: [],
				};

				// 3. 清理文件系统
				console.log("[WorkspaceManager] Clearing workspace files");
				const files = await storage.listFiles(`${WORKSPACE_NAMESPACE}/`);
				for (const file of files) {
					await storage.deleteFile(file);
				}

				// 4. 触发事件
				console.log("[WorkspaceManager] Emitting clear events");
				this.emit("cleared");
				this.emit("state:updated", this.state);

				console.log("[WorkspaceManager] Workspace clear completed");
			});
		} catch (error) {
			console.error("[WorkspaceManager] Clear failed:", error);
			throw new Error(
				`Failed to clear workspace: ${error instanceof Error ? error.message : "Unknown error"}`,
			);
		}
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

import { type WorkspaceManager, type WorkspaceState } from "./types";
import { storage } from "../storage/indexed-db";
import { EventEmitter } from "events";
import type { BaseTask, TaskMemory } from "../../types";
import { serviceManager } from "../service-manager";
import type { ActionNode, ActionStep } from "../../types";
import { type WorkspaceEvents } from "./types";
import { nanoid } from "nanoid";
import { StoredFile, FileType } from "../storage/types";
const STATE_KEY = "current-state";

export class WorkspaceManagerImpl
	extends EventEmitter
	implements WorkspaceManager
{
	private state: WorkspaceState = {
		goal: "",
		status: "thinking",
		projectId: "",
		taskSummary: "",
		thoughts: [],
		memories: [],
		actions: [],
		files: [],
	};

	constructor() {
		super();
		this.loadInitialState().catch(console.error);
		this.setupEventListeners();
	}

	private setupEventListeners() {
		const executionAgent = serviceManager.executionAgent;
		const taskManager = serviceManager.taskManager;
		const memoryService = serviceManager.memoryService;
		const planningService = serviceManager.planningService;

		if (!memoryService) {
			console.error("[WorkspaceManager] Memory service not found");
			return;
		}

		console.log("[WorkspaceManager] Setting up memory service event listeners");

		taskManager.on("taskUpdated", (task) => {
			console.log("[WorkspaceManager] Task updated:", task);
			this.addOrUpdateAction({
				id: `action-${task.id}`,
				taskId: task.id,
				taskContent: task.title,
				status: task.status,
				timestamp: new Date().toISOString(),
				steps: [],
			});
		});

		// 监听步骤开始
		executionAgent.on("step:started", ({ task, step }) => {
			this.updateActionStep(task.id, step.id, {
				id: step.id,
				taskId: task.id,
				content: step.content,
				status: "running",
				timestamp: new Date().toISOString(),
				type: step.type,
			});
		});

		// 监听步骤完成
		executionAgent.on("step:completed", ({ task, step, result }) => {
			this.updateActionStep(task.id, step.id, {
				status: "completed",
				id: step.id,
				taskId: task.id,
				content: step.content,
				timestamp: new Date().toISOString(),
				type: step.type,

				...(result.llmResponse && { llmResponse: result.llmResponse }),
				...(result.toolResponse && { toolResponse: result.toolResponse }),
				...(result.functionCall && { functionCall: result.functionCall }),
				...(result.reflectionResponse && {
					reflectionResponse: result.reflectionResponse,
				}),
				...(result.expectedOutcome && {
					expectedOutcome: result.expectedOutcome,
				}),
				...(result.metadata && { metadata: result.metadata }),
				...(result.input && { input: result.input }),
				...(result.tools && { tools: result.tools }),
			});

			console.log("[WorkspaceManager] Step completed:", this.state);
		});

		// 监听步骤失败
		executionAgent.on("step:failed", ({ task, step, error }) => {
			this.updateActionStep(task.id, step.id, {
				status: "failed",
				metadata: { error: error.message },
			});
		});

		// 添加记忆服务的事件监听
		memoryService.on("memoryStored", async (memory: TaskMemory) => {
			console.log("[WorkspaceManager] Received memoryStored event:", memory);
			await this.addMemory(memory);
			this.emit("memory:added", memory);
		});

		memoryService.on("memoryUpdated", async (memory: TaskMemory) => {
			console.log("[WorkspaceManager] Received memoryUpdated event:", memory);
			await this.updateMemory(memory.id, memory);
			this.emit("memory:updated", memory);
		});

		memoryService.on("memoryCleared", async () => {
			console.log("[WorkspaceManager] Received memoryCleared event");
			await this.updateState({ memories: [] });
			this.emit("memory:cleared");
		});

		// 验证事件监听器是否已注册
		console.log(
			"[WorkspaceManager] Event listeners:",
			memoryService.eventNames(),
		);

		// 监听 OutputService 的文件生成事件
		serviceManager.outputService.on("file:generated", async (data) => {
			console.log("[WorkspaceManager] File generated:", data);
			await this.refreshFiles();
		});

		// 监听文件更新事件
		serviceManager.outputService.on("file:updated", async (data) => {
			console.log("[WorkspaceManager] File updated:", data);
			await this.refreshFiles();
		});

		planningService.on("projectIdGenerated", (projectId) => {
			this.updateState({ projectId });
		});
		planningService.on("projectPlancreated", (projectId, plan) => {
			serviceManager.outputService.savePlan(projectId, plan);
		});
	}

	private async addOrUpdateAction(action: ActionNode) {
		const existingActionIndex = this.state.actions.findIndex(
			(a) => a.taskId === action.taskId,
		);
		const newActions = [...this.state.actions];

		if (existingActionIndex >= 0) {
			newActions[existingActionIndex] = {
				...newActions[existingActionIndex],
				...action,
				steps: [...newActions[existingActionIndex].steps, ...action.steps],
			};
		} else {
			newActions.push(action);
		}

		await this.updateState({ actions: newActions });
	}

	private async updateActionStep(
		taskId: string,
		stepId: string,
		updates: Partial<ActionStep>,
	) {
		const newState = { ...this.state };
		const actionIndex = newState.actions.findIndex((a) => a.taskId === taskId);

		if (actionIndex >= 0) {
			const action = newState.actions[actionIndex];
			const stepIndex = action.steps.findIndex((s) => s.id === stepId);

			if (stepIndex >= 0) {
				// 更���已存在的步骤
				action.steps[stepIndex] = {
					...action.steps[stepIndex],
					...updates,
				};
			} else {
				// 添加新步骤
				action.steps.push({
					id: stepId,
					taskId,
					...updates,
				} as ActionStep);
			}

			// 更新动作状态
			action.status = this.calculateActionStatus(action.steps);
		} else {
			// 如果动作不存在，创建新动作
			newState.actions.push({
				taskId,
				id: taskId,
				taskContent: "",
				status: "pending",
				timestamp: new Date().toISOString(),
				steps: [
					{
						id: stepId,
						taskId,
						...updates,
					} as ActionStep,
				],
			});
		}

		await this.updateState({ actions: [...newState.actions] });
	}

	private calculateActionStatus(steps: ActionStep[]): ActionNode["status"] {
		if (steps.some((step) => step.status === "failed")) return "failed";
		if (steps.some((step) => step.status === "running")) return "running";
		if (steps.every((step) => step.status === "completed")) return "completed";
		return "pending";
	}

	// 修改 updateState 方法以支持函数式更新
	async updateState(updates: Partial<WorkspaceState>): Promise<void> {
		this.state = { ...this.state, ...updates };
		await storage.setState(STATE_KEY, this.state);
		this.emit("state:updated", this.state);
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

	async saveFile(path: string, content: string): Promise<void> {
		await storage.transaction(async () => {
			// 创建 StoredFile 对象
			const file: StoredFile = {
				id: nanoid(),
				path: `${path}`,
				content,
				metadata: {
					title: path.split("/").pop() || "Untitled",
					type: this.getFileType(path),
					tags: [],
					created: Date.now(),
					updated: Date.now(),
					version: "1.0.0",
					status: "draft",
				},
				lastModified: Date.now(),
			};

			// 保存文件内容
			await storage.saveFile(file.path, file);

			// 更新文件列表
			const fileInfo = {
				path,
				type: file.metadata.type,
				size: new Blob([content]).size,
				lastModified: file.lastModified,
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
			this.emit("file:updated", file);
		});
	}

	async readFile(path: string): Promise<string> {
		const content = await storage.readFile(`${path}`);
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

				await storage.clear();

				// 2. 重置内存中的状态
				console.log("[WorkspaceManager] Resetting in-memory state");
				this.state = {
					goal: "",
					status: "thinking",
					projectId: "",
					thoughts: [],
					memories: [],
					actions: [],
					files: [],
					taskSummary: "",
				};

				// 3. 清理文件系统
				console.log("[WorkspaceManager] Clearing workspace files");
				const files = await storage.listFiles();
				for (const file of files) {
					await storage.deleteFile(file.path);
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
	private getFileType(path: string): FileType {
		const ext = path.split(".").pop()?.toLowerCase();

		switch (ext) {
			case "md":
				return "markdown";
			case "api":
			case "yaml":
			case "json":
				return "api";
			case "tech":
			case "arch":
				return "technical";
			default:
				return "report";
		}
	}

	// 类型安全的事件监听器
	on<E extends keyof WorkspaceEvents>(
		event: E,
		listener: (...args: any[]) => void,
	): this {
		return super.on(event, listener as any);
	}

	off<E extends keyof WorkspaceEvents>(
		event: E,
		listener: (...args: any[]) => void,
	): this {
		return super.off(event, listener);
	}

	// 添加新的记忆相关方法
	async addMemory(memory: TaskMemory): Promise<void> {
		await storage.transaction(async () => {
			// 更新内存中的状态
			const newMemories = [...this.state.memories, memory];
			console.log("[WorkspaceManager] Adding memory:", memory);

			// 更新状态并持久化
			await this.updateState({ memories: newMemories });

			// 触发记忆添加事件
			this.emit("memory:added", memory);
		});
	}

	async updateMemory(
		memoryId: string,
		updates: Partial<TaskMemory>,
	): Promise<void> {
		await storage.transaction(async () => {
			const memoryIndex = this.state.memories.findIndex(
				(m) => m.id === memoryId,
			);
			if (memoryIndex === -1) {
				throw new Error(`Memory ${memoryId} not found`);
			}

			const updatedMemories = [...this.state.memories];
			updatedMemories[memoryIndex] = {
				...updatedMemories[memoryIndex],
				...updates,
			};

			await this.updateState({ memories: updatedMemories });
			this.emit("memory:updated", updatedMemories[memoryIndex]);
		});
	}

	async getMemories(): Promise<TaskMemory[]> {
		return this.state.memories;
	}

	// 添加文件相关的方法
	async listWorkspaceFiles(): Promise<StoredFile[]> {
		try {
			const files = await storage.listFiles();
			return files;
		} catch (error) {
			console.error("[WorkspaceManager] Error listing files:", error);
			throw error;
		}
	}

	// 刷新文件列表
	async refreshFiles() {
		try {
			const files = await this.listWorkspaceFiles();
			// 更新工作区状态
			await this.updateState({
				files: files.map((file) => ({
					path: file.path.replace(``, ""),
					type: file.metadata.type,
					size: new Blob([file.content]).size,
					lastModified: file.lastModified,
				})),
			});

			// 触发文件列表更新事件
			this.emit("file:updated", files);
		} catch (error) {
			console.error("[WorkspaceManager] Error refreshing files:", error);
			this.emit("error", error);
		}
	}
}

// 导出单例
export const workspaceManager = new WorkspaceManagerImpl();

import { EventEmitter } from "events";
import type {
	WorkspaceState,
	WorkspaceEventMap,
	WorkspaceEventType,
} from "./types";
import { StoredFile } from "../storage/types";

import {
	WorkspaceEventManager,
	WorkspaceStateManager,
	WorkspaceFileSystem,
} from "./managers";

import { ServiceManager, serviceManager } from "../service-manager";

export class WorkspaceManager extends EventEmitter {
	private eventManager: WorkspaceEventManager;
	private stateManager: WorkspaceStateManager;
	private fileSystem: WorkspaceFileSystem;

	constructor() {
		super();

		// 初始化管理器
		this.eventManager = new WorkspaceEventManager();
		this.stateManager = new WorkspaceStateManager(
			this.eventManager,
			this.getInitialState(),
		);
		this.fileSystem = new WorkspaceFileSystem(this.eventManager);

		// 设置事件转发
		this.setupEventForwarding();
	}

	// 状态管理
	async getState(): Promise<WorkspaceState> {
		return this.stateManager.getState();
	}

	async updateState(updates: Partial<WorkspaceState>): Promise<void> {
		await this.stateManager.updateState(updates);
	}

	// 文件操作
	async saveFile(path: string, content: string): Promise<void> {
		await this.fileSystem.saveFile(path, content);
	}

	async readFile(path: string): Promise<string> {
		return this.fileSystem.readFile(path);
	}

	async deleteFile(path: string): Promise<void> {
		await this.fileSystem.deleteFile(path);
	}

	async listFiles(): Promise<StoredFile[]> {
		return this.fileSystem.listFiles();
	}

	// 用量管理
	async getDailyUsage(): Promise<number> {
		return this.stateManager.getDailyUsage();
	}

	async incrementDailyUsage(amount: number): Promise<void> {
		return this.stateManager.incrementDailyUsage(amount);
	}

	async resetDailyUsage(): Promise<void> {
		return this.stateManager.resetDailyUsage();
	}

	// 工作区操作
	async initialize(): Promise<void> {
		try {
			await this.stateManager.loadState();
			await this.fileSystem.buildFileTree();
			this.eventManager.emit("workspace:initialized", undefined);
		} catch (error) {
			console.error("[WorkspaceManager] Initialization failed:", error);
			this.eventManager.emit("workspace:error", error as Error);
			throw error;
		}
	}

	async clear(): Promise<void> {
		try {
			await this.stateManager.resetState();
			this.eventManager.emit("workspace:cleared", undefined);
		} catch (error) {
			console.error("[WorkspaceManager] Clear failed:", error);
			this.eventManager.emit("workspace:error", error as Error);
			throw error;
		}
	}

	// 事件系统
	on<E extends WorkspaceEventType>(
		event: E,
		handler: (data: WorkspaceEventMap[E]) => void,
	): this {
		this.eventManager.on(event, handler);
		return this;
	}

	off<E extends WorkspaceEventType>(
		event: E,
		handler: (data: WorkspaceEventMap[E]) => void,
	): this {
		this.eventManager.off(event, handler);
		return this;
	}

	// 私有方法
	private getInitialState(): WorkspaceState {
		const today = new Date().toISOString().split("T")[0];
		return {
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
			dailyUsage: 0,
			lastUpdateDate: today,
		};
	}

	private setupEventForwarding(): void {
		const forwardEvent = <E extends WorkspaceEventType>(
			event: E,
			data: WorkspaceEventMap[E],
		) => {
			this.emit(event, data);
		};

		(Object.keys({} as WorkspaceEventMap) as WorkspaceEventType[]).forEach(
			(event) => {
				this.eventManager.on(event, (data) => forwardEvent(event, data));
			},
		);
	}
}

// 导出单例
export const workspaceManager = new WorkspaceManager();

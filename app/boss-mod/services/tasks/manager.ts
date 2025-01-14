import { type Task, type TaskEventMap } from "./types";
import { EventEmitter } from "events";
import { type TaskMemory } from "../../types";
import { type TaskStatus } from "../../types";
import { storage } from "../storage/indexed-db";

interface TaskManagerState {
	tasks: Array<{
		id: string;
		task: Task;
	}>;
	taskHistory: Array<{
		taskId: string;
		memories: TaskMemory[];
	}>;
}

export class TaskManager extends EventEmitter {
	private tasks: Map<string, Task> = new Map();
	private taskHistory: Map<string, TaskMemory[]> = new Map();
	private readonly STORAGE_KEY = "task-manager";

	constructor() {
		super();
		console.log("[TaskManager] Initialized with empty task map");
		this.loadState().catch(console.error);
	}

	// 添加事件类型
	on<E extends keyof TaskEventMap>(
		event: E,
		listener: (data: TaskEventMap[E]) => void,
	): this {
		return super.on(event, listener);
	}

	emit<E extends keyof TaskEventMap>(event: E, data: TaskEventMap[E]): boolean {
		return super.emit(event as string, data);
	}

	// 添加任务
	addTask(task: Task): void {
		// 使用 debug 级别的日志记录详细信息
		console.debug(`[TaskManager] Validating task:`, task);

		// 详细的字段验证日志
		if (!task.id) {
			console.error("[TaskManager] Task has no ID:", task);
			throw new Error("Task must have an ID");
		}

		if (!task.title) {
			console.error("[TaskManager] Task has no title:", task);
			throw new Error("Task must have a title");
		}

		if (!task.description) {
			console.error("[TaskManager] Task has no description:", task);
			throw new Error("Task must have a description");
		}

		// 检查任务是否已存在
		const existingTask = this.tasks.get(task.id);
		if (existingTask) {
			console.log(`[TaskManager] Task ${task.id} already exists, updating`);
		}

		// 存储任务
		this.tasks.set(task.id, task);
		this.saveState().catch(console.error);

		// 验证添加结果
		const addedTask = this.tasks.get(task.id);
		if (!addedTask) {
			console.error(`[TaskManager] Failed to add task ${task.id}`);
			throw new Error(`Failed to add task ${task.id}`);
		}

		// 只在成功时输出简洁的确认信息
		console.log(`[TaskManager] Successfully added/updated task ${task.id}`);
		this.emit("taskAdded", addedTask);
	}

	// 获取所有任务
	getAllTasks(): Task[] {
		const tasks = Array.from(this.tasks.values());
		console.log("[TaskManager] Retrieved tasks:", tasks);

		return tasks;
	}

	// 获取任务
	getTask(taskId: string): Task | null {
		const task = this.tasks.get(taskId);
		return task || null;
	}

	// 更新任务状态
	updateTaskStatus(taskId: string, status: TaskStatus, metadata?: any): void {
		console.log(`[TaskManager] Updating task ${taskId} status to ${status}`);
		const task = this.tasks.get(taskId);
		if (!task) {
			const error = new Error(`Task ${taskId} not found`);
			console.error(`[TaskManager] ${error.message}`);
			throw error;
		}
		console.log("[TaskManager] Updating task:", task);

		const updatedTask = {
			...task,
			status,
			metadata: {
				...task.metadata,
				...metadata,
			},
		};

		try {
			// Store the updated task first
			this.tasks.set(taskId, updatedTask);

			// Emit event with safe cloned data to prevent undefined references
			this.emit("taskUpdated", { ...updatedTask });

			// Check for parent task group
			if (task.groupId) {
				this.updateTaskGroupStatus(task.groupId);
			}

			// Save state
			this.saveState().catch((error) => {
				console.error(`[TaskManager] Failed to save state:`, error);
			});
		} catch (error) {
			console.error(`[TaskManager] Failed to update task ${taskId}:`, error);
			// Revert the task update
			this.tasks.set(taskId, task);
			throw error;
		}
	}

	// 清理所有任务
	clear(): void {
		this.tasks.clear();
		this.taskHistory.clear();
		this.saveState().catch(console.error);

		console.log(`[TaskManager] Current task count:`, this.tasks.size);
		this.emit("cleared", undefined);
	}

	// 调试方法
	debugState(): void {
		// console.log("[TaskManager] Current state:");
		// console.log("Task count:", this.tasks.size);
		// console.log("Task map:", this.tasks);
		// console.log("Task IDs:", Array.from(this.tasks.keys()));
		this.tasks.forEach((task, id) => {
			console.log(`Task ${id}:`, {
				id: task.id,
				status: task.status,
				title: task.title,
				dependencies: task.dependencies,
			});
		});
	}

	// 添加任务相关的记忆
	addTaskMemory(taskId: string, memory: TaskMemory): void {
		const memories = this.taskHistory.get(taskId) || [];
		memories.push(memory);
		this.taskHistory.set(taskId, memories);
		this.saveState().catch(console.error);
		this.emit("memoryAdded", { taskId, memory });
	}

	// 获取任务状态
	getTaskStatus(taskId: string): TaskStatus | null {
		return this.tasks.get(taskId)?.status || null;
	}

	// 获取任务的完成历史
	getTaskHistory(taskId: string): TaskMemory[] {
		return this.taskHistory.get(taskId) || [];
	}

	// 检查任务是否完成
	isTaskCompleted(taskId: string): boolean {
		const task = this.tasks.get(taskId);
		return task?.status === "completed";
	}
	// 检查任务是否已批准
	isTaskApproved(taskId: string): boolean {
		const task = this.tasks.get(taskId);

		if (!task) {
			console.log(`[TaskManager] Task ${taskId} not found`);
			return false;
		}
		const isApproved =
			task.status !== "pending" &&
			task.status !== "rejected" &&
			task.status !== "processing";
		return isApproved;
	}

	// 获取所有依赖已批准的待处理任务
	getExecutableTasks(): Task[] {
		return Array.from(this.tasks.values()).filter((task) => {
			if (task.status !== "pending") return false;
			return task.dependencies.every((depId: string) =>
				this.isTaskApproved(depId),
			);
		});
	}

	public async initialize(): Promise<void> {
		console.log("[TaskManager] Initializing...");
		// // 1. 清理现有状态
		this.tasks.clear();
		this.taskHistory.clear();

		// 2. 初始化事件监听器
		this.setupEventListeners();

		// 3. 设置初始状态
		this.emit("initialized", undefined);
	}

	public restoreTasks(tasks: Task[]): void {
		console.log("[TaskManager] Restoring tasks:", tasks);
		// 1. 清理现有任务
		this.tasks.clear();

		// 2. 恢复任务和它们的关系
		tasks.forEach((task) => {
			this.tasks.set(task.id, task);
		});

		// 3. 重建索引和依赖关系
		this.rebuildDependencies();

		// 4. 发出恢复事件
		this.emit("tasksRestored", undefined);
	}

	private rebuildDependencies(): void {
		// 重建任务依赖关系
		this.tasks.forEach((task) => {
			if (task.dependencies?.length) {
				task.dependencies.forEach((depId) => {
					const depTask = this.tasks.get(depId);
					if (!depTask) {
						console.warn(
							`[TaskManager] Missing dependency: ${depId} for task ${task.id}`,
						);
					}
				});
			}
		});
	}

	private setupEventListeners(): void {
		// Add any event listeners here if needed
		console.log("[TaskManager] Setting up event listeners");
	}

	private updateTaskGroupStatus(groupId: string): void {
		const group = this.tasks.get(groupId);
		if (!group || group.type !== "task_group") return;

		console.log("[TaskManager] Updating task group status:", group);
		const children = Array.from(this.tasks.values()).filter(
			(task) => task.metadata?.parentId === groupId,
		);

		if (
			children.length > 0 &&
			children.every((task) => task.status === "completed")
		) {
			this.updateTaskStatus(groupId, "completed");
		}
	}

	// Add new method to persist state
	private async saveState(): Promise<void> {
		try {
			// 转换 Map 为可序列化的数组格式
			const serializedTasks = Array.from(this.tasks.entries()).map(
				([id, task]) => ({
					id,
					task: {
						...task,
						id: task.id.startsWith("T-") ? task.id : `T-${task.id}`,
					},
				}),
			);

			const serializedHistory = Array.from(this.taskHistory.entries()).map(
				([taskId, memories]) => ({
					taskId,
					memories,
				}),
			);

			const state: TaskManagerState = {
				tasks: serializedTasks,
				taskHistory: serializedHistory,
			};

			await storage.setState(this.STORAGE_KEY, state);
		} catch (error) {
			console.error("[TaskManager] Failed to save state:", error);
			throw error;
		}
	}

	// Add new method to load state
	private async loadState(): Promise<void> {
		try {
			const state = await storage.getState<TaskManagerState>(this.STORAGE_KEY);
			if (!state) return;

			// 清空现有数据
			this.tasks.clear();
			this.taskHistory.clear();

			// 恢复任务
			if (Array.isArray(state.tasks)) {
				state.tasks.forEach(({ id, task }) => {
					this.tasks.set(id, {
						...task,
						id: task.id.startsWith("T-") ? task.id : `T-${task.id}`,
					});
				});
			}

			// 恢复历史记录
			if (Array.isArray(state.taskHistory)) {
				state.taskHistory.forEach(({ taskId, memories }) => {
					this.taskHistory.set(taskId, memories);
				});
			}

			this.emit("tasksRestored", undefined);
		} catch (error) {
			console.error("[TaskManager] Failed to load state:", error);
			throw error;
		}
	}
}

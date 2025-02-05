import {
	type Task,
	type TaskStatus,
	type TaskEventMap,
	type ITaskManager,
	type TaskMetadata,
	type TypedEventEmitter,
} from "./types";
import { EventEmitter } from "events";
import { storage } from "../storage/indexed-db";
import { ServiceManager } from "../service-manager";
import { BaseService } from "../base-service";

interface TaskManagerState {
	tasks: Array<{
		id: string;
		task: Task;
	}>;
}

export class TaskManager extends BaseService implements ITaskManager {
	private tasks: Map<string, Task> = new Map();
	private readonly STORAGE_KEY = "task-manager";
	private subscribers: Set<(tasks: Task[]) => void> = new Set();

	constructor(serviceManager: ServiceManager) {
		super(serviceManager);
		this.loadState().catch(console.error);
	}

	subscribe(callback: (tasks: Task[]) => void): () => void {
		this.subscribers.add(callback);
		return () => this.subscribers.delete(callback);
	}

	unsubscribe(callback: (tasks: Task[]) => void): void {
		this.subscribers.delete(callback);
	}

	private emitTasks(): void {
		const tasks = this.getAllTasks();
		this.subscribers.forEach((callback) => callback(tasks));
	}

	addTask(task: Task): void {
		// 验证任务
		if (!task.id || !task.title || !task.description) {
			throw new Error("Invalid task data");
		}

		// 确保任务有基础元数据
		const metadata: TaskMetadata = {
			...task.metadata,
			createdAt: task.metadata?.createdAt || Date.now(),
			updatedAt: task.metadata?.updatedAt || Date.now(),
			attempts: task.metadata?.attempts || 0,
		};

		// 创建新任务
		const newTask: Task = {
			...task,
			status: "created",
			metadata,
		};

		// 存储任务
		this.tasks.set(task.id, newTask);
		this.saveState().catch(console.error);

		// 发出事件
		this.emit("task:created", newTask);

		this.emitTasks();
	}

	updateTask(taskId: string, updates: Partial<Task>): void {
		const task = this.tasks.get(taskId);
		if (!task) throw new Error(`Task ${taskId} not found`);

		const updatedTask: Task = {
			...task,
			...updates,
			metadata: {
				...task.metadata,
				createdAt: task.metadata?.createdAt || Date.now(),
				attempts: task.metadata?.attempts || 0,
				updatedAt: Date.now(),
				...(updates.metadata || {}),
			},
		};

		this.tasks.set(taskId, updatedTask);
		this.saveState().catch(console.error);
		this.emit("task:updated", updatedTask);
		this.emitTasks();
	}
	updateTaskStatus(taskId: string, status: TaskStatus, metadata?: any): void {
		const task = this.tasks.get(taskId);
		if (!task) {
			throw new Error(`Task ${taskId} not found`);
		}

		const updatedTask: Task = {
			...task,
			status,
			metadata: {
				...task.metadata,
				updatedAt: Date.now(),
				...metadata,
			},
		};

		this.tasks.set(taskId, updatedTask);
		this.saveState().catch((error) => {
			console.error(`[TaskManager] Failed to save state:`, error);
		});

		this.emit("task:updated", updatedTask);
		this.emitTasks();

		if (status === "completed") {
			this.checkDependentTasks(taskId);
		}
	}

	getTask(taskId: string): Task | null {
		return this.tasks.get(taskId) || null;
	}

	getAllTasks(): Task[] {
		return Array.from(this.tasks.values());
	}

	getReadyTasks(): Task[] {
		return Array.from(this.tasks.values()).filter(
			(task) => task.status === "ready",
		);
	}

	isTaskReady(taskId: string): boolean {
		return this.checkDependencies(taskId);
	}

	clear(): void {
		this.tasks.clear();
		this.saveState().catch(console.error);
		// 不需要发送特定事件，因为监听者应该订阅具体的任务事件
	}

	private checkDependencies(taskId: string): boolean {
		const task = this.tasks.get(taskId);
		if (!task) return false;

		return task.dependencies.every((depId) => {
			const depTask = this.tasks.get(depId);
			return depTask && depTask.status === "completed";
		});
	}

	private checkDependentTasks(completedTaskId: string): void {
		this.tasks.forEach((task) => {
			if (
				task.status === "pending" &&
				task.dependencies.includes(completedTaskId) &&
				this.checkDependencies(task.id)
			) {
				this.updateTaskStatus(task.id, "ready");
			}
		});
	}

	private async saveState(): Promise<void> {
		const state: TaskManagerState = {
			tasks: Array.from(this.tasks.entries()).map(([id, task]) => ({
				id,
				task,
			})),
		};

		await storage.setState(this.STORAGE_KEY, state);
	}

	private async loadState(): Promise<void> {
		const state = await storage.getState<TaskManagerState>(this.STORAGE_KEY);
		if (!state) return;

		this.tasks.clear();
		state.tasks.forEach(({ id, task }) => {
			this.tasks.set(id, task);
		});
	}
}

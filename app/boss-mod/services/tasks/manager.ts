import { type Task, type TaskEventMap } from "./types";
import { EventEmitter } from "events";
import { type TaskMemory } from "../../types";
import { type TaskStatus } from "../../types";

export class TaskManager extends EventEmitter {
	private tasks: Map<string, Task> = new Map();
	private taskHistory: Map<string, TaskMemory[]> = new Map();

	constructor() {
		super();
		console.log("[TaskManager] Initialized with empty task map");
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
		// console.log(`[TaskManager] Adding task:`, task);

		// 确保任务有有效的 ID
		if (!task.id) {
			console.error("[TaskManager] Task has no ID:", task);
			throw new Error("Task must have an ID");
		}

		// 检查任务是否已存在
		const existingTask = this.tasks.get(task.id);
		if (existingTask) {
			console.log(
				`[TaskManager] Task ${task.id} already exists, updating:`,
				existingTask,
			);
		}

		// 存储任务
		this.tasks.set(task.id, task);

		// 验证添加结果
		const addedTask = this.tasks.get(task.id);
		if (!addedTask) {
			console.error(`[TaskManager] Failed to add task ${task.id}`);
			throw new Error(`Failed to add task ${task.id}`);
		}

		// console.log(`[TaskManager] Task ${task.id} added successfully:`, addedTask);
		// console.log(`[TaskManager] Current task count:`, this.tasks.size);

		// 调试当前状态

		// 发出事件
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
			console.error(`[TaskManager] Task ${taskId} not found`);
			return;
		}

		const updatedTask = {
			...task,
			status,
			metadata: {
				...task.metadata,
				...metadata,
			},
		};

		// 存储更新后的任务
		this.tasks.set(taskId, updatedTask);

		// 验证更新
		const verifyTask = this.tasks.get(taskId);
		if (!verifyTask) {
			console.error(`[TaskManager] Failed to update task ${taskId}`);
			throw new Error(`Failed to update task ${taskId}`);
		}

		// 发出事件
		this.emit("taskUpdated", verifyTask);
	}

	// 清理所有任务
	clear(): void {
		console.log("[TaskManager] Clearing all tasks");
		console.log(`[TaskManager] Previous task count:`, this.tasks.size);

		this.tasks.clear();
		this.taskHistory.clear();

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
		return task?.status === "approved";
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
		// 1. 清理现有状态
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

		// 4. 发出恢复完成事件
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
}

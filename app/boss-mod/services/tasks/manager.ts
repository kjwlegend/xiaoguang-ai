import { type Task, type TaskStatus, type TaskEventMap } from "./types";
import { EventEmitter } from "events";
import { type TaskMemory } from "../memory/types";

export class TaskManager extends EventEmitter {
	private tasks: Map<string, Task> = new Map();
	private taskHistory: Map<string, TaskMemory[]> = new Map();

	constructor() {
		super();
	}

	// 添加事件类型
	on<E extends keyof TaskEventMap>(
		event: E,
		listener: (data: TaskEventMap[E]) => void,
	): this {
		return super.on(event, listener);
	}

	emit<E extends keyof TaskEventMap>(event: E, data: TaskEventMap[E]): boolean {
		return super.emit(event, data);
	}

	// 添加任务
	addTask(task: Task): void {
		this.tasks.set(task.id, task);
		this.emit("taskAdded", task);
	}

	// 更新任务状态
	updateTaskStatus(taskId: string, status: TaskStatus, metadata?: any): void {
		const task = this.tasks.get(taskId);
		if (!task) throw new Error(`Task ${taskId} not found`);

		const updatedTask = {
			...task,
			status,
			metadata: {
				...task.metadata,
				...metadata,
			},
		};

		this.tasks.set(taskId, updatedTask);
		this.emit("taskUpdated", updatedTask);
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

	// 获取任务的完整历史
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
			return task.dependencies.every((depId) => this.isTaskApproved(depId));
		});
	}

	// 获取任务
	getTask(taskId: string): Task | null {
		return this.tasks.get(taskId) || null;
	}

	// 获取所有任务
	getAllTasks(): Task[] {
		return Array.from(this.tasks.values());
	}

	clear(): void {
		this.tasks.clear();
		this.emit("cleared");
	}
}

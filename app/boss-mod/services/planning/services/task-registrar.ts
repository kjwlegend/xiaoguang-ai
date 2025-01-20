import type { PlanningResult, PlanningTask } from "../types";
import type { TaskManager } from "../../tasks/manager";
import { TaskValidationError } from "../errors";
import { validateTask } from "../utils/validation";
import { EventEmitter } from "events";
import { EVENTS } from "../constants";
import { TaskQueue } from "../../tasks/queue";
import { IdGenerator } from "../utils/id-generator";
import { TaskStatus } from "../../tasks/types";

export interface ITaskRegistrar {
	registerTasks(plan: PlanningResult): void;
	validateTask(task: PlanningTask): boolean;
	findTask(taskId: string): PlanningTask | undefined;
	approveTask(taskId: string): void;
	rejectTask(taskId: string, reason?: string): void;
	getApprovedTasks(): PlanningTask[];
	getAllTasks(): PlanningTask[];
}

export class TaskRegistrar extends EventEmitter implements ITaskRegistrar {
	private registeredTasks: Map<string, PlanningTask> = new Map();
	private idMapping: Map<string, string> = new Map(); // 存储原始ID到新ID的映射

	constructor(
		private taskManager: TaskManager,
		private taskQueue: TaskQueue,
	) {
		super();
	}

	registerTasks(plan: PlanningResult): void {
		console.log("[TaskRegistrar] Starting task registration");

		// 清理现有任务和ID映射
		this.registeredTasks.clear();
		this.idMapping.clear();

		// 确保 taskGroups 存在
		if (!plan.taskGroups) {
			plan.taskGroups = [];
		}

		// 第一遍遍历：创建ID映射
		const updatedGroups = plan.taskGroups.map((group) => {
			// 生成新的组ID，保留原始ID信息
			const groupId = IdGenerator.generateId("group", group.id);
			IdGenerator.registerUsedId(groupId);

			// 处理组内任务
			const tasks = group.tasks.map((task) => {
				// 生成新的任务ID，保留原始ID信息
				const newId = IdGenerator.generateId("task", task.id);
				IdGenerator.registerUsedId(newId);

				// 将新旧ID添加到映射表，用于更新依赖关系
				this.idMapping.set(task.id, newId);

				return {
					...task,
					id: newId,
					groupId,
					dependencies: task.dependencies,
				};
			});

			return { ...group, id: groupId, tasks };
		});

		// 直接赋值给 plan.taskGroups
		plan.taskGroups = updatedGroups;

		// 更新依赖关系
		plan.taskGroups = plan.taskGroups.map((group) => ({
			...group,
			tasks: group.tasks.map((task) => ({
				...task,
				dependencies: task.dependencies
					.map((depId) => this.idMapping.get(depId))
					.filter((id): id is string => !!id),
			})),
		}));

		// 注册所有任务
		plan.taskGroups.forEach((group) => {
			group.tasks.forEach((task) => {
				try {
					this.registerSingleTask(task);
				} catch (error) {
					console.error(
						`[TaskRegistrar] Failed to register task ${task.id}:`,
						error,
					);
					throw error;
				}
			});
		});

		console.log("[TaskRegistrar] Task registration completed");
	}

	validateTask(task: PlanningTask): boolean {
		try {
			validateTask(task);
			return true;
		} catch (error) {
			return false;
		}
	}

	findTask(taskId: string): PlanningTask | undefined {
		return this.registeredTasks.get(taskId);
	}

	private registerSingleTask(task: PlanningTask): void {
		// 验证任务
		if (!this.validateTask(task)) {
			throw new TaskValidationError("Invalid task data", task.id);
		}

		// 存储到本地 Map
		this.registeredTasks.set(task.id, task);

		// 注册到任务管理器
		this.taskManager.addTask({
			...task,
			status: task.status || "created",
			metadata: {
				...task.metadata,
				attempts: 0,
				createdAt: Date.now(),
				updatedAt: Date.now(),
			},
		});

		// 发出任务创建事件
		this.emit(EVENTS.TASK.STATUS_UPDATED, {
			taskId: task.id,
			status: "created",
		});
	}

	// 添加辅助方法来获取原始ID
	private getOriginalId(newId: string): string | undefined {
		for (const [originalId, mappedId] of this.idMapping.entries()) {
			if (mappedId === newId) {
				return originalId;
			}
		}
		return undefined;
	}

	approveTask(taskId: string): void {
		const task = this.taskManager.getTask(taskId);
		if (!task) {
			throw new TaskValidationError("Task not found", taskId);
		}

		// 更新任务状态
		this.taskManager.updateTaskStatus(taskId, "approved", {
			approvedAt: Date.now(),
		});

		const isReady = this.taskManager.isTaskReady(taskId);
		if (isReady) {
			this.taskManager.updateTaskStatus(taskId, "ready");
			this.taskManager.emit("task:ready", task);
		} else {
			this.taskManager.updateTaskStatus(taskId, "pending");
		}

		// 发出任务审批事件
		this.emit(EVENTS.TASK.APPROVED, { taskId });
	}

	rejectTask(taskId: string, reason?: string): void {
		const task = this.taskManager.getTask(taskId);
		if (!task) {
			throw new TaskValidationError("Task not found", taskId);
		}

		// 更新任务状态
		this.taskManager.updateTaskStatus(taskId, "rejected");

		// 发出任务拒绝事件
		this.emit(EVENTS.TASK.REJECTED, { taskId, reason });
	}

	getApprovedTasks(): PlanningTask[] {
		return Array.from(this.registeredTasks.values()).filter(
			(task) => task.status === "ready",
		);
	}

	getAllTasks(): PlanningTask[] {
		return Array.from(this.registeredTasks.values());
	}

	// 添加辅助方法
	private isTaskQueued(taskId: string): boolean {
		return this.taskManager.getTask(taskId)?.status === "executing";
	}
}

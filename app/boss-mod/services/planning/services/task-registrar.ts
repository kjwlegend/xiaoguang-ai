import type { PlanningTask } from "../types";
import type { PlanningResult } from "../../../types";
import type { TaskManager } from "../../tasks/manager";
import { TaskValidationError } from "../errors";
import { validateTask } from "../utils/validation";
import { EventEmitter } from "events";
import { EVENTS } from "../constants";
import { TaskQueue } from "../../tasks/queue";
import { IdGenerator } from "../utils/id-generator";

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
		plan.taskGroups.forEach((group) => {
			group.tasks.forEach((task) => {
				const originalId = task.id;
				if (!originalId || IdGenerator.isIdUsed(originalId)) {
					const newId = IdGenerator.generateTaskId();
					this.idMapping.set(originalId || `temp_${Date.now()}`, newId);
				} else {
					this.idMapping.set(originalId, originalId);
				}
				IdGenerator.registerUsedId(this.idMapping.get(originalId)!);
			});
		});

		// 处理每个任务组
		plan.taskGroups = plan.taskGroups.map((group) => {
			// 生成或验证组 ID
			const groupId = group.id || IdGenerator.generateGroupId();
			IdGenerator.registerUsedId(groupId);

			// 处理组内任务
			const tasks = group.tasks.map((task) => {
				const originalId = task.id;
				const newId = this.idMapping.get(originalId || `temp_${Date.now()}`)!;

				// 更新依赖关系
				const updatedDependencies = task.dependencies
					.map((depId) => {
						const mappedId = this.idMapping.get(depId);
						if (!mappedId) {
							console.warn(`Unknown dependency ID: ${depId}, removing it`);
							return null;
						}
						return mappedId;
					})
					.filter((id): id is string => id !== null);

				return {
					...task,
					id: newId,
					groupId,
					dependencies: updatedDependencies,
				};
			});

			return {
				...group,
				id: groupId,
				tasks,
			};
		});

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
			status: task.status || "pending",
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
		this.taskManager.updateTaskStatus(taskId, "ready", {
			approvedAt: Date.now(),
		});

		// 发出任务审批事件
		this.emit(EVENTS.TASK.APPROVED, { taskId });
	}

	rejectTask(taskId: string, reason?: string): void {
		const task = this.taskManager.getTask(taskId);
		if (!task) {
			throw new TaskValidationError("Task not found", taskId);
		}

		// 更新任务状态
		this.taskManager.updateTaskStatus(taskId, "rejected", {
			rejectedAt: Date.now(),
			rejectionReason: reason,
		});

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

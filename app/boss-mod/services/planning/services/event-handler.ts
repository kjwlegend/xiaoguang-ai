import type { TaskStatus } from "../../tasks/types";
import type { PlanningResult } from "../../../types";
import type { TaskManager } from "../../tasks/manager";
import type { TaskQueue } from "../../tasks/queue";
import type { StateManager } from "./state-manager";
import { EVENTS, PLANNING_STATUS } from "../constants";
import { EventEmitter } from "events";

export interface IEventHandler {
	setupEventListeners(): void;
	handleTaskStatusUpdate(taskId: string, status: TaskStatus): void;
	handlePlanCompletion(): void;
}

export class EventHandler extends EventEmitter implements IEventHandler {
	constructor(
		private taskManager: TaskManager,
		private taskQueue: TaskQueue,
		private stateManager: StateManager,
	) {
		super();
		this.setupEventListeners();
	}

	setupEventListeners(): void {
		// 监听任务状态变化
		this.taskManager.on("task:updated", (task) => {
			this.handleTaskStatusUpdate(task.id, task.status);
		});

		// 监听任务队列事件
		this.taskQueue.on("queue:started", () => {
			this.stateManager.updateState({ status: PLANNING_STATUS.EXECUTING });
		});

		this.taskQueue.on("queue:paused", () => {
			this.stateManager.updateState({ status: PLANNING_STATUS.PAUSED });
		});

		this.taskQueue.on("execution:completed", ({ taskId }) => {
			this.handleTaskCompletion(taskId);
		});

		this.taskQueue.on("execution:failed", ({ taskId, error }) => {
			this.handleTaskFailure(taskId, error);
		});
	}

	handleTaskStatusUpdate(taskId: string, status: TaskStatus): void {
		// 发出任务状态更新事件
		this.emit(EVENTS.TASK.STATUS_UPDATED, {
			taskId,
			status,
		});

		// 检查是否所有任务都已完成
		if (this.areAllTasksCompleted()) {
			this.handlePlanCompletion();
		}
	}

	handlePlanCompletion(): void {
		const currentPlan = this.stateManager.getCurrentPlan();
		if (!currentPlan) return;

		this.stateManager.updateState({
			status: PLANNING_STATUS.COMPLETED,
		});

		this.emit(EVENTS.PLAN.COMPLETED, currentPlan);
	}

	private handleTaskCompletion(taskId: string): void {
		// 更新任务状态
		this.taskManager.updateTaskStatus(taskId, "completed");

		// 检查依赖此任务的其他任务
		this.checkDependentTasks(taskId);
	}

	private handleTaskFailure(taskId: string, error: Error): void {
		this.taskManager.updateTaskStatus(taskId, "failed", {
			error: error.message,
		});

		// 如果任务失败次数超过限制，可能需要暂停执行
		const task = this.taskManager.getTask(taskId);
		if (task && task.metadata.attempts >= 3) {
			this.taskQueue.pause();
			this.stateManager.updateState({ status: PLANNING_STATUS.FAILED });
		}
	}

	private checkDependentTasks(completedTaskId: string): void {
		const allTasks = this.taskManager.getAllTasks();

		allTasks.forEach((task) => {
			if (
				task.dependencies.includes(completedTaskId) &&
				task.status === "pending"
			) {
				// 检查是否所有依赖都已完成
				const allDependenciesMet = task.dependencies.every((depId) => {
					const depTask = this.taskManager.getTask(depId);
					return depTask && depTask.status === "completed";
				});

				if (allDependenciesMet) {
					this.taskManager.updateTaskStatus(task.id, "ready");
				}
			}
		});
	}

	private areAllTasksCompleted(): boolean {
		const allTasks = this.taskManager.getAllTasks();
		return allTasks.every(
			(task) => task.status === "completed" || task.status === "rejected",
		);
	}
}

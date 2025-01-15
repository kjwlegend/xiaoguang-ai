import type { PlanningState } from "../types";
import type { PlanningResult } from "../../../types";
import { StateError } from "../errors";
import { EVENTS, STORAGE_KEYS, PLANNING_STATUS } from "../constants";
import { EventEmitter } from "events";
import { storage } from "../../storage/indexed-db";

export interface IStateManager {
	updateState(updates: Partial<PlanningState>): void;
	getState(): PlanningState;
	saveState(): Promise<void>;
	loadState(): Promise<void>;
	resetState(): void;
}

export class StateManager extends EventEmitter implements IStateManager {
	private state: PlanningState = {
		currentPlan: null,
		taskIdCounter: 0,
		status: PLANNING_STATUS.IDLE,
	};

	constructor() {
		super();
		this.loadState().catch(console.error);
	}

	updateState(updates: Partial<PlanningState>): void {
		const previousState = { ...this.state };

		this.state = {
			...this.state,
			...updates,
		};

		// 检查状态变化
		if (this.state.status !== previousState.status) {
			this.emit(EVENTS.PLAN.STATE_UPDATED, this.state);
		}

		// 如果计划发生变化
		if (this.state.currentPlan !== previousState.currentPlan) {
			if (this.state.currentPlan) {
				this.emit(EVENTS.PROJECT.PLAN_UPDATED, {
					//   projectId: this.state.projectId,
					plan: this.state.currentPlan,
				});
			}
		}

		// 自动保存状态
		this.saveState().catch(console.error);
	}

	getState(): PlanningState {
		return { ...this.state };
	}

	async saveState(): Promise<void> {
		try {
			await storage.setState(STORAGE_KEYS.PLANNING_STATE, this.state);
		} catch (error) {
			throw new StateError(
				"Failed to save state",
				error instanceof Error ? error : undefined,
			);
		}
	}

	async loadState(): Promise<void> {
		try {
			const savedState = await storage.getState<PlanningState>(
				STORAGE_KEYS.PLANNING_STATE,
			);
			if (savedState) {
				this.state = savedState;

				// 如果有当前计划，发出更新事件
				if (this.state.currentPlan) {
					this.emit(EVENTS.PROJECT.PLAN_UPDATED, {
						// projectId: this.state.currentPlan.projectId,
						plan: this.state.currentPlan,
					});
				}
			}
		} catch (error) {
			throw new StateError(
				"Failed to load state",
				error instanceof Error ? error : undefined,
			);
		}
	}

	resetState(): void {
		this.state = {
			currentPlan: null,
			taskIdCounter: 0,
			status: PLANNING_STATUS.IDLE,
		};
		this.saveState().catch(console.error);
	}

	// 辅助方法
	getCurrentPlan(): PlanningResult | null {
		return this.state.currentPlan;
	}

	getNextTaskId(): number {
		const nextId = this.state.taskIdCounter + 1;
		this.updateState({ taskIdCounter: nextId });
		return nextId;
	}

	isPlanningInProgress(): boolean {
		return this.state.status === PLANNING_STATUS.PLANNING;
	}

	isExecutionInProgress(): boolean {
		return this.state.status === PLANNING_STATUS.EXECUTING;
	}
}

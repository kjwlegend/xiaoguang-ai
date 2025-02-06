import type { PlanningContext, PlanningTask, IPlanningService } from "./types";
import type { PlanningResult } from "./types";
import type { MemoryService } from "../memory/types";
import type { TaskManager } from "../tasks/manager";
import type { TaskQueue } from "../tasks/queue";
import { EventEmitter } from "events";
import { PlanGenerator } from "./services/plan-generator";
import { TaskRegistrar } from "./services/task-registrar";
import { StateManager } from "./services/state-manager";
import { EventHandler } from "./services/event-handler";
import { LLMService } from "@/app/services/llm/types";
import { EVENTS, PLANNING_STATUS } from "./constants";
import { IdGenerator } from "./utils/id-generator";
import { ModelPreference, ServiceManager } from "../service-manager";
import { BaseService } from "../base-service";
import { createAutomatedWorkflow } from "@/app/services/api/chats";

export class PlanningService extends BaseService implements IPlanningService {
	private planGenerator: PlanGenerator;
	private taskRegistrar: TaskRegistrar;
	private stateManager: StateManager;
	private eventHandler: EventHandler;

	constructor(
		serviceManager: ServiceManager,
		private memoryService: MemoryService,
		private taskManager: TaskManager,
		private taskQueue: TaskQueue,
		private llmService: LLMService,
	) {
		super(serviceManager);

		// 初始化子服务
		this.planGenerator = new PlanGenerator(serviceManager, this.llmService);
		this.taskRegistrar = new TaskRegistrar(this.taskManager, this.taskQueue);
		this.stateManager = new StateManager();
		this.eventHandler = new EventHandler(
			this.taskManager,
			this.taskQueue,
			this.stateManager,
		);

		// 设置事件转发
		this.setupEventForwarding();
	}

	async createPlan(
		context: PlanningContext,
		onAnalysisChunk?: (chunk: string) => void,
	): Promise<PlanningResult> {
		try {
			// 更新状态
			this.stateManager.updateState({
				status: PLANNING_STATUS.PLANNING,
			});

			// 生成计划
			const plan = await this.planGenerator.generateInitialPlan(
				context,
				onAnalysisChunk,
			);
			const taskCount = this.planGenerator.countTasks(plan);

			// 注册任务
			this.taskRegistrar.registerTasks(plan);

			// 更新状态
			this.stateManager.updateState({
				currentPlan: plan,
				status: PLANNING_STATUS.IDLE,
				taskIdCounter: taskCount,
			});

			// 发出计划创建事件
			this.emit(EVENTS.PROJECT.PLAN_CREATED, {
				projectId: IdGenerator.generateProjectId(),
				plan,
			});

			return plan;
		} catch (error) {
			// 更新状态
			this.stateManager.updateState({
				status: PLANNING_STATUS.FAILED,
			});

			// 重新抛出错误
			throw error;
		}
	}

	async approveTask(taskId: string): Promise<void> {
		this.taskRegistrar.approveTask(taskId);
	}

	async rejectTask(taskId: string, reason?: string): Promise<void> {
		this.taskRegistrar.rejectTask(taskId, reason);

		// 存储拒绝原因到记忆服务
		if (reason) {
			await this.memoryService.storeMemory({
				id: `${taskId}-rejection-${Date.now()}`,
				type: "error",
				content: reason,
			});
		}
	}

	restorePlan(plan: PlanningResult): void {
		// 更新状态
		this.stateManager.updateState({
			currentPlan: plan,
			status: PLANNING_STATUS.IDLE,
		});

		// 重新注册任务
		this.taskRegistrar.registerTasks(plan);
	}

	clear(): void {
		// 重置所有状态
		this.stateManager.resetState();
		this.taskManager.clear();
		this.taskQueue.clear();
	}

	// 获取计划状态
	getPlanStatus(): {
		plan: PlanningResult | null;
		queueStatus: ReturnType<TaskQueue["getStatus"]>;
		completionRate: number;
	} {
		const currentPlan = this.stateManager.getCurrentPlan();
		if (!currentPlan) {
			return {
				plan: null,
				queueStatus: this.taskQueue.getStatus(),
				completionRate: 0,
			};
		}

		const allTasks = this.taskRegistrar.getAllTasks();
		const completedTasks = allTasks.filter(
			(task) => task.status === "completed",
		);

		return {
			plan: currentPlan,
			queueStatus: this.taskQueue.getStatus(),
			completionRate: completedTasks.length / allTasks.length,
		};
	}

	private setupEventForwarding(): void {
		// 转发计划生成器事件
		this.planGenerator.on(EVENTS.PLAN.STARTED, (data) => {
			this.emit(EVENTS.PLAN.STARTED, data);
		});

		this.planGenerator.on(EVENTS.PLAN.COMPLETED, (data) => {
			this.emit(EVENTS.PLAN.COMPLETED, data);
		});

		// 转发任务注册器事件
		this.taskRegistrar.on(EVENTS.TASK.STATUS_UPDATED, (data) => {
			this.emit(EVENTS.TASK.STATUS_UPDATED, data);
		});

		this.taskRegistrar.on(EVENTS.TASK.APPROVED, (data) => {
			this.emit(EVENTS.TASK.APPROVED, data);
		});

		this.taskRegistrar.on(EVENTS.TASK.REJECTED, (data) => {
			this.emit(EVENTS.TASK.REJECTED, data);
		});

		// 转发状态管理器事件
		this.stateManager.on(EVENTS.PLAN.STATE_UPDATED, (data) => {
			this.emit(EVENTS.PLAN.STATE_UPDATED, data);
		});

		this.stateManager.on(EVENTS.PROJECT.PLAN_UPDATED, (data) => {
			this.emit(EVENTS.PROJECT.PLAN_UPDATED, data);
		});
	}
}

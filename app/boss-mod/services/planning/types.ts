import type { BaseTask } from "../../types";
import type { TaskStatus } from "../tasks/types";
import type { ModelType } from "../../components/agent-control/AgentControlPanel";
import type { MetaData } from "../../types";

// Planning 相关类型
export interface PlanningTask extends BaseTask {
	groupId: string;
	subTasks?: PlanningTask[];
}

export interface PlanningResult {
	taskGroups: Array<{
		id: string;
		title: string;
		tasks: PlanningTask[];
	}>;
	taskSummary: string;
	metadata: MetaData;
}

// Planning 上下文
export interface PlanningContext {
	goal: string;
	projectId: string;
	model: ModelType;
	constraints?: {
		background?: string;
		audience?: string;
		language?: string;
		style?: string;
	};
}

// Planning 任务
export interface PlanningTask extends BaseTask {
	groupId: string;
	subTasks?: PlanningTask[];
}

// Planning 事件映射
export interface PlanningEventMap {
	// 项目相关事件
	"project:created": { projectId: string };
	"project:planCreated": { projectId: string; plan: PlanningResult };
	"project:planUpdated": { projectId: string; plan: PlanningResult };

	// 计划相关事件
	"plan:started": { planId: string; context: PlanningContext };
	"plan:completed": PlanningResult;
	"plan:failed": { error: Error; context: PlanningContext };
	"plan:stateUpdated": PlanningResult;

	// 任务相关事件
	"task:statusUpdated": {
		taskId: string;
		status: TaskStatus;
		metadata?: Record<string, any>;
	};
	"task:approved": { taskId: string };
	"task:rejected": { taskId: string; reason?: string };
}

// Planning 服务接口
export interface IPlanningService {
	createPlan(context: PlanningContext): Promise<PlanningResult>;
	approveTask(taskId: string): Promise<void>;
	rejectTask(taskId: string, reason?: string): Promise<void>;
	restorePlan(plan: PlanningResult): void;
	clear(): void;
}

// Planning 状态
export interface PlanningState {
	currentPlan: PlanningResult | null;
	taskIdCounter: number;
	status: "idle" | "planning" | "executing" | "paused" | "completed" | "failed";
}

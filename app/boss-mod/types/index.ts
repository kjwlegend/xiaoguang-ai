import { Tool } from "../services/tools/types";
import { TaskMetadata, TaskStatus, TaskType } from "../services/tasks/types";

type Dependencies = string[];

export interface BaseMetaData {
	createdAt: number;
	updatedAt: number;
}

interface MetaData extends BaseMetaData {
	type?: string;
	estimatedTime?: string;
	domain?: string;
	parentId?: string;
	complexity?: number;
	language?: string;
	style?: string;
	tags?: string[];
	order?: number;
	dependencies?: Dependencies;
}
// 任务基础接口
export interface BaseTask {
	id: string;
	title: string;
	description: string;
	type: TaskType;
	status: TaskStatus;
	dependencies: Dependencies;
	metadata?: TaskMetadata;
}

export interface ThoughtNode extends BaseTask {
	content: string;
	timestamp: string;
	children?: ThoughtNode[];
	taskSummary?: string;
}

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

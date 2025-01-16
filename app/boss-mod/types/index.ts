import { Tool } from "../services/tools/types";
import { TaskMetadata, TaskStatus, TaskType } from "../services/tasks/types";

type Dependencies = string[];

export interface BaseMetaData {
	createdAt: number;
	updatedAt: number;
}

export interface MetaData extends BaseMetaData {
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

// 统一的任务节点类型
export interface TaskNode extends BaseTask {
	content: string;
	timestamp: string;
	children?: TaskNode[];
	groupId?: string;
}

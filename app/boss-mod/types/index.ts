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

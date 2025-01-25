export type ToolCategory =
	| "file_operation" // 文件操作
	| "code_analysis" // 代码分析
	| "code_generation" // 代码生成
	| "web_search" // 网络搜索
	| "data_processing" // 数据处理
	| "system_operation" // 系统操作
	| string; // 扩展类型

export interface ToolParameter {
	type: string;
	description: string;
	enum?: string[];
	items?: {
		type: string;
		enum?: string[];
	};
	properties?: Record<string, ToolParameter>;
}

export interface Tool {
	id: string;
	name: string;
	description: string;
	category: ToolCategory;
	parameters: {
		type: "object";
		properties: Record<string, ToolParameter>;
		required?: string[];
	};
	execute: (params: any) => Promise<any>;
	validate: (params: any) => boolean;
}

export interface ToolResult<T = any> {
	success: boolean;
	data?: T;
	error?: Error;
	metadata?: {
		duration: number;
		resourcesUsed?: string[];
		warnings?: string[];
	};
}

export interface ToolContext {
	task: {
		id: string;
		goal: string;
	};
	memory: {
		get: (key: string) => Promise<any>;
		set: (key: string, value: any) => Promise<void>;
	};
	env: Record<string, string>;
}

export interface ToolRegistry {
	register(tool: Tool): void;
	unregister(toolId: string): void;
	get(toolId: string): Tool | undefined;
	list(category?: ToolCategory): Tool[];
	execute(
		toolId: string,
		params: any,
		context: ToolContext,
	): Promise<ToolResult>;
}

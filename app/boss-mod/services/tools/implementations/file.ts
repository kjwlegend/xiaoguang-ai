import { type Tool } from "../types";

// 读取文件
export const fileReadTool: Tool = {
	id: "file_read",
	name: "Read File",
	description: "Plan file read operation",
	category: "file_operation",
	parameters: {
		type: "object",
		properties: {
			path: {
				type: "string",
				description: "File path",
			},
		},
		required: ["path"],
	},
	validate: (params) => {
		return typeof params.path === "string";
	},
	execute: async (params) => {
		return {
			type: "file_operation",
			operation: "read",
			path: params.path,
			timestamp: Date.now(),
		};
	},
};

// 写入文件
export const fileWriteTool: Tool = {
	id: "file_write",
	name: "Write File",
	description: "Plan file write operation",
	category: "file_operation",
	parameters: {
		type: "object",
		properties: {
			path: {
				type: "string",
				description: "Target file path",
			},
			content: {
				type: "string",
				description: "Content to write",
			},
			operation: {
				type: "string",
				enum: ["create", "update", "append"],
				description: "Write operation type",
			},
		},
		required: ["path", "content", "operation"],
	},
	validate: (params) => {
		return (
			typeof params.path === "string" &&
			typeof params.content === "string" &&
			["create", "update", "append"].includes(params.operation)
		);
	},
	execute: async (params) => {
		return {
			type: "file_operation",
			operation: params.operation,
			path: params.path,
			content: params.content,
			timestamp: Date.now(),
		};
	},
};

// 列出目录内容
export const fileListTool: Tool = {
	id: "file_list",
	name: "List Directory",
	description: "Plan directory listing operation",
	category: "file_operation",
	parameters: {
		type: "object",
		properties: {
			path: {
				type: "string",
				description: "Directory path",
			},
		},
		required: ["path"],
	},
	validate: (params) => {
		return typeof params.path === "string";
	},
	execute: async (params) => {
		return {
			type: "file_operation",
			operation: "list",
			path: params.path,
			timestamp: Date.now(),
		};
	},
};

export const fileTools = [fileReadTool, fileWriteTool, fileListTool];

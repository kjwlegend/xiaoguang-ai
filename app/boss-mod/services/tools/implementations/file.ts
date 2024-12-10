import { type Tool, type ToolParameter, type ToolResult } from "../types";
import {
	readFile,
	writeFile,
	mkdir,
	readdir,
	stat,
	unlink,
	rename,
} from "fs/promises";
import { join, dirname } from "path";

// 读取文件
export const fileReadTool: Tool = {
	id: "file_read",
	name: "Read File",
	description: "Read content from a file",
	category: "file_operation",
	parameters: {
		type: "object",
		properties: {
			path: {
				type: "string",
				description: "File path",
			},
			encoding: {
				type: "string",
				description: "File encoding",
				enum: ["utf8", "binary"],
			},
		},
		required: ["path"],
	},
	validate: (params) => {
		return typeof params.path === "string";
	},
	execute: async (params) => {
		return readFile(params.path, params.encoding || "utf8");
	},
};

// 写入文件
export const fileWriteTool: Tool = {
	id: "file_write",
	name: "Write File",
	description: "Write content to a file",
	category: "file_operation",
	parameters: {
		type: "object",
		properties: {
			path: {
				type: "string",
				description: "File path",
			},
			content: {
				type: "string",
				description: "Content to write",
			},
			encoding: {
				type: "string",
				description: "File encoding",
				enum: ["utf8", "binary"],
			},
			createDir: {
				type: "boolean",
				description: "Create directory if not exists",
			},
		},
		required: ["path", "content"],
	},
	validate: (params) => {
		return (
			typeof params.path === "string" && typeof params.content === "string"
		);
	},
	execute: async (params) => {
		if (params.createDir) {
			await mkdir(dirname(params.path), { recursive: true });
		}
		await writeFile(params.path, params.content, params.encoding || "utf8");
		return { path: params.path };
	},
};

// 列出目录内容
export const fileListTool: Tool = {
	id: "file_list",
	name: "List Directory",
	description: "List contents of a directory",
	category: "file_operation",
	parameters: {
		type: "object",
		properties: {
			path: {
				type: "string",
				description: "Directory path",
			},
			pattern: {
				type: "string",
				description: "File pattern (e.g., *.ts)",
			},
			recursive: {
				type: "boolean",
				description: "Include subdirectories",
			},
		},
		required: ["path"],
	},
	validate: (params) => {
		return typeof params.path === "string";
	},
	execute: async function (params) {
		const files = await readdir(params.path, { withFileTypes: true });
		const results = [];

		for (const file of files) {
			const fullPath = join(params.path, file.name);
			if (params.recursive && file.isDirectory()) {
				const subResults = await fileListTool.execute({
					...params,
					path: fullPath,
				});
				results.push(...subResults);
			} else {
				const stats = await stat(fullPath);
				results.push({
					name: file.name,
					path: fullPath,
					type: file.isDirectory() ? "directory" : "file",
					size: stats.size,
					modified: stats.mtime,
				});
			}
		}

		if (params.pattern) {
			const regex = new RegExp(params.pattern.replace("*", ".*"));
			return results.filter((f) => regex.test(f.name));
		}

		return results;
	},
};

// 删除文件
export const fileDeleteTool: Tool = {
	id: "file_delete",
	name: "Delete File",
	description: "Delete a file",
	category: "file_operation",
	parameters: {
		type: "object",
		properties: {
			path: {
				type: "string",
				description: "File path",
			},
			force: {
				type: "boolean",
				description: "Force deletion",
			},
		},
		required: ["path"],
	},
	validate: (params) => {
		return typeof params.path === "string";
	},
	execute: async (params) => {
		await unlink(params.path);
		return { deleted: params.path };
	},
};

// 代码文件特定操作
export const codeFileTool: Tool = {
	id: "file_code",
	name: "Code File Operations",
	description: "Specialized operations for code files",
	category: "file_operation",
	parameters: {
		type: "object",
		properties: {
			path: {
				type: "string",
				description: "File path",
			},
			operation: {
				type: "string",
				description: "Operation to perform",
				enum: ["insert", "replace", "delete"],
			},
			position: {
				type: "object",
				description: "Position in file",
				properties: {
					line: {
						type: "number",
						description: "Line number",
					},
					column: {
						type: "number",
						description: "Column number",
					},
				},
			},
			content: {
				type: "string",
				description: "Content to insert/replace",
			},
			range: {
				type: "object",
				description: "Range for replace/delete",
				properties: {
					start: {
						type: "object",
						description: "Start position",
						properties: {
							line: {
								type: "number",
								description: "Start line number",
							},
							column: {
								type: "number",
								description: "Start column number",
							},
						},
					},
					end: {
						type: "object",
						description: "End position",
						properties: {
							line: {
								type: "number",
								description: "End line number",
							},
							column: {
								type: "number",
								description: "End column number",
							},
						},
					},
				},
			},
		},
		required: ["path", "operation"],
	},
	validate: (params) => {
		return (
			typeof params.path === "string" &&
			["insert", "replace", "delete"].includes(params.operation)
		);
	},
	execute: async (params) => {
		const content = await readFile(params.path, "utf8");
		const lines = content.split("\n");

		switch (params.operation) {
			case "insert":
				if (!params.position || !params.content) {
					throw new Error("Position and content required for insert operation");
				}
				lines.splice(params.position.line, 0, params.content);
				break;

			case "replace":
				if (!params.range || !params.content) {
					throw new Error("Range and content required for replace operation");
				}
				const startLine = params.range.start.line;
				const endLine = params.range.end.line;
				lines.splice(startLine, endLine - startLine + 1, params.content);
				break;

			case "delete":
				if (!params.range) {
					throw new Error("Range required for delete operation");
				}
				lines.splice(
					params.range.start.line,
					params.range.end.line - params.range.start.line + 1,
				);
				break;
		}

		await writeFile(params.path, lines.join("\n"), "utf8");
		return {
			path: params.path,
			operation: params.operation,
			success: true,
		};
	},
};

// 移动/重命名文件
export const fileMoveRenameTool: Tool = {
	id: "file_move",
	name: "Move/Rename File",
	description: "Move or rename a file or directory",
	category: "file_operation",
	parameters: {
		type: "object",
		properties: {
			source: {
				type: "string",
				description: "Source path",
			},
			destination: {
				type: "string",
				description: "Destination path",
			},
			createDir: {
				type: "boolean",
				description: "Create destination directory if not exists",
			},
			overwrite: {
				type: "boolean",
				description: "Overwrite if destination exists",
			},
		},
		required: ["source", "destination"],
	},
	validate: (params) => {
		return (
			typeof params.source === "string" &&
			typeof params.destination === "string"
		);
	},
	execute: async (params) => {
		const { source, destination, createDir, overwrite } = params;

		// 检查源文件是否存在
		try {
			await stat(source);
		} catch {
			throw new Error(`Source path ${source} does not exist`);
		}

		// 如果需要，创建目标目录
		if (createDir) {
			await mkdir(dirname(destination), { recursive: true });
		}

		// 检查目标文件是否存在
		try {
			const destStat = await stat(destination);
			if (destStat.isFile() && !overwrite) {
				throw new Error(`Destination ${destination} already exists`);
			}
		} catch (error) {
			// 目标不存在，可以继续
		}

		// 执行移动/重命名
		await rename(source, destination);

		return {
			source,
			destination,
			operation: source === destination ? "rename" : "move",
			success: true,
		};
	},
};

// 更新导出的工具列表
export const fileTools = [
	fileReadTool,
	fileWriteTool,
	fileListTool,
	fileDeleteTool,
	codeFileTool,
	fileMoveRenameTool,
];

// ... 其他文件操作工具

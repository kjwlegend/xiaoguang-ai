import { EventEmitter } from "events";
import { OutputService, OutputOptions, FileOperation } from "./types";
import { FileType, StoredFile } from "../storage/types";
import { ExecutionResult } from "../execution/types";
import { storage } from "../storage/indexed-db";
import { nanoid } from "nanoid";
import { OutputEvents } from "./types";

export class OutputServiceImpl extends EventEmitter implements OutputService {
	constructor() {
		super();
	}

	on<E extends keyof OutputEvents>(
		event: E,
		listener: (data: OutputEvents[E]) => void,
	): this {
		return super.on(event, listener);
	}
	emit<E extends keyof OutputEvents>(
		event: E,
		...args: Parameters<OutputEvents[E]>
	): boolean {
		return super.emit(event, ...args);
	}

	async generateFile(
		result: ExecutionResult,
		options: OutputOptions,
	): Promise<StoredFile> {
		// 1. 创建文档基础结构
		const file: StoredFile = {
			id: nanoid(),
			path: options.filePath || `unknown-${nanoid()}.md`,
			content: "",
			metadata: {
				title: options.metadata?.title || "Untitled Document",
				type: options.type,
				tags: options.metadata?.tags || [],
				created: Date.now(),
				updated: Date.now(),
				version: "1.0.0",
				status: "draft",
			},
			sections: [],
			lastModified: Date.now(),
		};

		try {
			// 2. 处理执行结果
			const content = await this.processExecutionResult(result);
			file.content = content;

			// 3. 保存到存储
			await storage.saveFile(file.path, file);

			// 4. 发出文档生成事件
			this.emit("file:generated", file);

			return file;
		} catch (error) {
			console.error("Error generating file:", error);
			throw error;
		}
	}

	private async processExecutionResult(
		result: ExecutionResult,
	): Promise<string> {
		// 处理执行结果，转换为文档内容
		const sections: string[] = [];

		// 1. 添加执行概述
		sections.push(this.generateSummarySection(result));

		// 2. 处理每个步骤的输出
		sections.push(this.generateStepsSection(result));

		// 3. 添加执行指标
		sections.push(this.generateMetricsSection(result));

		return sections.join("\n\n");
	}

	private generateSummarySection(result: ExecutionResult): string {
		return `# Execution Summary
Success: ${result.success}
Steps Completed: ${result.steps.length}
Duration: ${result.metrics.duration}ms
`;
	}

	private generateStepsSection(result: ExecutionResult): string {
		return `# Execution Steps

${result.steps
	.map(
		(step, index) => `
## Step ${index + 1}: ${step.type}
${step.content}

Output:
\`\`\`
${JSON.stringify(result.output[index], null, 2)}
\`\`\`
`,
	)
	.join("\n")}
`;
	}

	private generateMetricsSection(result: ExecutionResult): string {
		return `# Execution Metrics
- Duration: ${result.metrics.duration}ms
- Tools Used: ${result.metrics.toolsUsed.join(", ")}
- Memory Accessed: ${result.metrics.memoryAccessed}
`;
	}

	async exportFile(file: StoredFile, format: string): Promise<Blob> {
		// 导出文档实现
		throw new Error("Method not implemented.");
	}

	async updateFile(
		id: string,
		updates: Partial<StoredFile>,
	): Promise<StoredFile> {
		const existing = await this.findDocumentById(id);
		if (!existing) {
			throw new Error(`Document not found: ${id}`);
		}

		const updated: StoredFile = {
			...existing,
			...updates,
			metadata: {
				...existing.metadata,
				...updates.metadata,
				updated: Date.now(),
			},
		};

		await storage.saveFile(updated.path, updated);
		return updated;
	}

	async createVersion(fileId: string, version: string): Promise<StoredFile> {
		throw new Error("Method not implemented.");
	}

	async getVersion(fileId: string, version: string): Promise<StoredFile> {
		throw new Error("Method not implemented.");
	}

	async listVersions(fileId: string): Promise<string[]> {
		throw new Error("Method not implemented.");
	}

	async handleFileOperation(operation: FileOperation): Promise<void> {
		// 1. 创建或获取文档
		let document = await this.findOrCreateDocument(operation.path);

		// 2. 根据操作类型处理内容
		switch (operation.operation) {
			case "create":
				document.content = operation.content;
				break;
			case "update":
				document.content = operation.content;
				break;
			case "append":
				document.content += "\n" + operation.content;
				break;
		}

		// 3. 更新元数据
		document.metadata = {
			...document.metadata,
			updated: Date.now(),
			version: this.incrementVersion(document.metadata.version),
		};

		// 4. 保存到存储
		await storage.saveFile(document.path, document);

		// 5. 发出事件
		this.emit("file:updated", document);
	}

	private async findOrCreateDocument(path: string): Promise<StoredFile> {
		// 尝试查找现有文档
		try {
			const existing = await storage.readFile(path);
			return existing as StoredFile;
		} catch {
			// 创建新文档
			return {
				id: nanoid(),
				path,
				content: "",
				metadata: {
					title: path.split("/").pop() || "Untitled",
					type: this.getFileType(path),
					tags: [],
					created: Date.now(),
					updated: Date.now(),
					version: "1.0.0",
					status: "draft",
				},
				lastModified: Date.now(),
			};
		}
	}

	private async findDocumentById(id: string): Promise<StoredFile | null> {
		const files = await storage.listFiles();
		return (files.find((file) => file.id === id) as StoredFile) || null;
	}

	private getFileType(path: string): FileType {
		const ext = path.split(".").pop()?.toLowerCase();

		switch (ext) {
			case "md":
				return "markdown" as FileType;
			case "api":
			case "yaml":
			case "json":
				return "api" as FileType;
			case "tech":
			case "arch":
				return "technical" as FileType;
			default:
				return "report" as FileType;
		}
	}

	private incrementVersion(currentVersion: string): string {
		const [major, minor, patch] = currentVersion.split(".").map(Number);
		return `${major}.${minor}.${patch + 1}`;
	}

	// 添加文档搜索功能
	async searchFiles(query: {
		type?: FileType;
		tags?: string[];
		path?: string;
		dateRange?: {
			start: number;
			end: number;
		};
	}): Promise<StoredFile[]> {
		const files = await storage.listFiles({ type: query.type });

		return files.filter((file) => {
			// 标签匹配
			if (query.tags && query.tags.length > 0) {
				if (!query.tags.every((tag) => file.metadata.tags.includes(tag))) {
					return false;
				}
			}

			// 路径匹配
			if (query.path && !file.path.startsWith(query.path)) {
				return false;
			}

			// 日期范围匹配
			if (query.dateRange) {
				const { start, end } = query.dateRange;
				if (file.metadata.created < start || file.metadata.created > end) {
					return false;
				}
			}

			return true;
		}) as StoredFile[];
	}

	// 添加文档合并功能
	async mergeFiles(
		files: StoredFile[],
		options: {
			title: string;
			type: FileType;
			strategy: "append" | "smart-merge";
		},
	): Promise<StoredFile> {
		const merged: StoredFile = {
			id: nanoid(),
			path: `outputs/merged/${options.title.toLowerCase().replace(/\s+/g, "-")}`,
			content: "",
			metadata: {
				title: options.title,
				type: options.type,
				tags: [...new Set(files.flatMap((file) => file.metadata.tags))],
				created: Date.now(),
				updated: Date.now(),
				version: "1.0.0",
				status: "draft",
			},
			sections: [],
			lastModified: Date.now(),
		};

		if (options.strategy === "append") {
			// 简单拼接
			merged.content = files.map((file) => file.content).join("\n\n---\n\n");
		} else {
			// 智能合并（可以后续实现更复杂的合并逻辑）
			merged.content = this.smartMergeContents(files);
		}

		await storage.saveFile(merged.path, merged);
		return merged;
	}

	private smartMergeContents(files: StoredFile[]): string {
		// 这里可以实现更智能的合并逻辑
		// 例如：去重、按主题组织、解决冲突等
		const sections = files.flatMap((file) => {
			const content = file.content;
			return content.split("\n\n").map((section: string) => ({
				content: section,
				source: file.metadata.title,
				timestamp: file.metadata.updated,
			}));
		});

		// 按时间排序
		sections.sort((a, b) => a.timestamp - b.timestamp);

		return sections.map((section) => section.content).join("\n\n");
	}
}

// 导出单例
export const outputService = new OutputServiceImpl();

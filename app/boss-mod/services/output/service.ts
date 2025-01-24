import { EventEmitter } from "events";
import {
	OutputService,
	OutputOptions,
	FileOperation,
	ProjectStructure,
	OutputPaths,
} from "./types";
import { FileType, StoredFile } from "../storage/types";
import { ExecutionResult } from "../execution/types";
import { storage } from "../storage/indexed-db";
import { nanoid } from "nanoid";
import { OutputEvents } from "./types";
import path from "path";
import { PlanningResult } from "../planning/types";
import { workspaceManager, WorkspaceManager } from "../workspace/manager";

export class OutputServiceImpl extends EventEmitter implements OutputService {
	private workspaceManager: WorkspaceManager;
	constructor() {
		super();
		this.workspaceManager = workspaceManager;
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
		const file: StoredFile = {
			id: nanoid(),
			path: options.filePath || `${options.projectId}/unknown-${nanoid()}.md`,
			content: "",
			metadata: {
				title: options.metadata?.title || "Untitled Document",
				type: options.type,
				tags: options.metadata?.tags || [],
				created: Date.now(),
				updated: Date.now(),
				version: "1.0.0",
				contentType: options.metadata?.contentType,
				size: 0,
			},
			lastModified: Date.now(),
		};

		try {
			const content = await this.processExecutionResult(result);
			file.content = content;
			file.metadata.size = new Blob([content]).size;
			// 确保项目目录存在
			await this.ensureProjectStructure(options.projectId);
			await this.workspaceManager.saveFile(file.path, file);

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
- Duration: ${result.metrics?.duration}ms
- Tools Used: ${result.metrics?.toolsUsed.join(", ")}
- Memory Accessed: ${result.metrics?.memoryAccessed}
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

		updated.metadata.size = new Blob([updated.content]).size;

		await this.workspaceManager.saveFile(updated.path, updated);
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
		const finalResultPath = operation.path;
		// 1. 创建或获取文档
		let document = await this.findOrCreateDocument(finalResultPath);
		await storage.createDirectory(finalResultPath);

		// 2. 根据操作类型处理内容
		switch (operation.operation) {
			case "create":
				document.content = operation.content;
				break;
			case "write":
				document.content = operation.content;
				break;
			case "append":
				document.content += "\n" + operation.content;
				break;
			case "shift":
				document.content = operation.content + "\n" + document.content;
				break;
		}

		// 3. 更新元数据
		document.metadata = {
			...document.metadata,
			isDirectory: false,
			updated: Date.now(),
			version: this.incrementVersion(document.metadata.version),
			size: new Blob([document.content]).size,
		};

		// 4. 保存到存储
		await this.workspaceManager.saveFile(document.path, document);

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
					size: 0,
					contentType: "document",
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
				return "document" as FileType;
			case "api":
			case "yaml":
			case "json":
				return "code" as FileType;
			default:
				return "document" as FileType;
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
				contentType: "document",
				size: 0,
			},
			lastModified: Date.now(),
		};

		if (options.strategy === "append") {
			// 简单拼接
			merged.content = files.map((file) => file.content).join("\n\n---\n\n");
		} else {
			// 智能合并（可以后续实现更复杂的合并逻辑）
			merged.content = this.smartMergeContents(files);
		}

		merged.metadata.size = new Blob([merged.content]).size;

		await this.workspaceManager.saveFile(merged.path, merged);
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

	private getProjectStructure(projectId: string): ProjectStructure {
		return {
			projectDir: `${projectId}`,
			stepsDir: `${projectId}/steps`,
			outputDir: `${projectId}/output`,
		};
	}

	private getOutputPaths(projectId: string): OutputPaths {
		const { projectDir, stepsDir, outputDir } =
			this.getProjectStructure(projectId);
		return {
			planPath: `${projectDir}/plan.md`,
			currentStepPath: `${stepsDir}/step-{n}.md`,
			finalResultPath: `${outputDir}/final-result.md`,
			reflectionPath: `${outputDir}/reflection.md`,
		};
	}

	async initializeProjectStructure(projectId: string): Promise<void> {
		const structure = this.getProjectStructure(projectId);

		// 创建所需的目录结构
		for (const dir of Object.values(structure)) {
			await storage.createDirectory(dir);
		}

		this.emit("project:initialized", { projectId, structure });
	}

	async savePlan(projectId: string, plan: PlanningResult): Promise<StoredFile> {
		const { planPath } = this.getOutputPaths(projectId);

		const planContent = plan.taskGroups
			.map((group) => {
				return `## ${group.title}\n${group.tasks.map((task) => `${task.title}\n${task.description}`).join("\n\n")}`;
			})
			.join("\n\n");

		const planFile: StoredFile = {
			id: nanoid(),
			path: planPath,
			content: planContent,
			metadata: {
				title: "Project Plan",
				type: "markdown",
				tags: ["plan"],
				created: Date.now(),
				updated: Date.now(),
				version: "1.0.0",
				size: new Blob([planContent]).size,
				contentType: "document",
			},
			lastModified: Date.now(),
		};

		await this.workspaceManager.saveFile(planPath, planFile);
		this.emit("plan:saved", planFile);
		return planFile;
	}

	async saveExecutionStep(
		projectId: string,
		stepNumber: number,
		result: ExecutionResult,
	): Promise<StoredFile> {
		const { stepsDir } = this.getProjectStructure(projectId);

		const stepTitle = result.steps.map((item) => item.content).join("\n");
		const stepExpectOutcome = result.steps
			.map((item) => item.expectedOutcome)
			.join("\n");

		const stepResult = result.output.map((item) => item.content).join("\n");

		const taskTitle = result.output[0].taskTitle;

		const taskPath = taskTitle.replace(/\s+/g, "-");

		const docContent = `
步骤任务: ${stepTitle}
期望结果: ${stepExpectOutcome}

步骤输出: 
${stepResult}
        `;

		const folderPath = `${stepsDir}/${taskPath}`;

		await storage.createDirectory(folderPath);

		const stepPath = `${stepsDir}/${taskPath}/step-${stepNumber.toString().padStart(2, "0")}.md`;

		const stepFile: StoredFile = {
			id: nanoid(),
			path: stepPath,
			content: docContent,
			metadata: {
				title: `Execution Step ${stepNumber}`,
				type: "markdown",
				tags: ["step", `step-${stepNumber}`],
				created: Date.now(),
				updated: Date.now(),
				version: "1.0.0",
				contentType: "document",
				size: new Blob([docContent]).size,
			},
			lastModified: Date.now(),
		};

		await this.workspaceManager.saveFile(stepPath, stepFile);
		this.emit("step:saved", stepFile);
		return stepFile;
	}

	async saveFinalOutput(
		projectId: string,
		result: ExecutionResult,
	): Promise<[StoredFile, StoredFile]> {
		const { finalResultPath, reflectionPath } = this.getOutputPaths(projectId);

		// 保存最终结果
		const finalResult = await this.generateFile(result, {
			projectId,
			type: "markdown",
			filePath: finalResultPath,
			metadata: {
				title: "Final Result",
				tags: ["output", "final"],
				contentType: "final-result",
			},
		});

		// 生成并保存反思文档
		const reflection = await this.generateFile(result, {
			projectId,
			type: "markdown",
			filePath: reflectionPath,
			metadata: {
				title: "Project Reflection",
				tags: ["output", "reflection"],
				contentType: "reflection",
			},
		});

		this.emit("output:completed", { finalResult, reflection });
		return [finalResult, reflection];
	}

	async ensureProjectStructure(projectId: string): Promise<void> {
		const structure = this.getProjectStructure(projectId);

		// Check if project already exists
		if (await storage.exists(structure.projectDir)) {
			return;
		}

		// Create project directory structure
		await this.initializeProjectStructure(projectId);
	}

	async getProjectFiles(projectId: string): Promise<StoredFile[]> {
		const { projectDir } = this.getProjectStructure(projectId);
		const files = await storage.listFiles();
		return files.filter((file) => file.path.startsWith(projectDir));
	}

	async cleanupProject(projectId: string): Promise<void> {
		const { projectDir } = this.getProjectStructure(projectId);
		await storage.deleteDirectory(projectDir, true);
		this.emit("project:cleaned", { projectId });
	}

	async getStepFiles(projectId: string): Promise<StoredFile[]> {
		const { stepsDir } = this.getProjectStructure(projectId);
		const files = await storage.listFiles();
		return files
			.filter((file) => file.path.startsWith(stepsDir))
			.sort((a, b) => {
				const getStepNumber = (path: string) => {
					const match = path.match(/step-(\d+)\.md$/);
					return match ? parseInt(match[1], 10) : 0;
				};
				return getStepNumber(a.path) - getStepNumber(b.path);
			});
	}

	async getProjectSummary(projectId: string): Promise<{
		plan?: StoredFile;
		steps: StoredFile[];
		finalResult?: StoredFile;
		reflection?: StoredFile;
	}> {
		const paths = this.getOutputPaths(projectId);

		const [plan, steps, finalResult, reflection] = await Promise.all([
			storage.readFile(paths.planPath).catch(() => undefined),
			this.getStepFiles(projectId),
			storage.readFile(paths.finalResultPath).catch(() => undefined),
			storage.readFile(paths.reflectionPath).catch(() => undefined),
		]);

		return {
			plan: plan as StoredFile | undefined,
			steps: steps as StoredFile[],
			finalResult: finalResult as StoredFile | undefined,
			reflection: reflection as StoredFile | undefined,
		};
	}
}

// 导出单例
export const outputService = new OutputServiceImpl();

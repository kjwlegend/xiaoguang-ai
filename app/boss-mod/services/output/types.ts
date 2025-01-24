import { FileMetadata, StoredFile, FileType } from "../storage/types";
import { ExecutionResult } from "../execution/types";
import { PlanningResult } from "../planning/types";

export interface OutputTemplate {
	id: string;
	name: string;
	type: FileType;
	template: string;
	schema: {
		sections: string[];
		required: string[];
	};
}

export interface OutputOptions {
	template?: string;
	type: FileType;
	metadata?: {
		title?: string;
		tags?: string[];
		contentType?: string;
	};
	filePath?: string;
	projectId: string;
}

export interface FileOperation {
	operation: "create" | "write" | "append" | "shift";
	path: string;
	content: string;
	metadata?: {
		taskId: string;
		stepId: string;
		timestamp: number | string;
	};
}

export interface OutputService {
	on<E extends keyof OutputEvents>(
		event: E,
		listener: (data: OutputEvents[E]) => void,
	): this;
	emit<E extends keyof OutputEvents>(
		event: E,
		...args: Parameters<OutputEvents[E]>
	): boolean;

	// 从执行结果生成文档
	generateFile(
		result: ExecutionResult,
		options: OutputOptions,
	): Promise<StoredFile>;

	// 导出文档
	exportFile(doc: StoredFile, format: string): Promise<Blob>;

	// 更新文档
	updateFile(id: string, updates: Partial<StoredFile>): Promise<StoredFile>;

	// 文档版本控制
	createVersion(docId: string, version: string): Promise<StoredFile>;
	getVersion(docId: string, version: string): Promise<StoredFile>;
	listVersions(docId: string): Promise<string[]>;

	// 处理文件操作决策
	handleFileOperation(operation: FileOperation): Promise<void>;

	ensureProjectStructure(projectId: string): Promise<void>;
	savePlan(projectId: string, plan: PlanningResult): Promise<StoredFile>;
	saveExecutionStep(
		projectId: string,
		stepNumber: number,
		result: ExecutionResult,
	): Promise<StoredFile>;
	saveFinalOutput(
		projectId: string,
		result: ExecutionResult,
	): Promise<[StoredFile, StoredFile]>;
}

export interface FileFormatter {
	format(content: string): string;
	validate(content: string): boolean;
}

export interface FileExporter {
	export(doc: StoredFile): Promise<Blob>;
	getSupportedFormats(): string[];
}

export interface OutputEvents {
	"file:generated": (file: StoredFile) => void;
	"file:updated": (file: StoredFile) => void;
	"project:initialized": (data: {
		projectId: string;
		structure: ProjectStructure;
	}) => void;
	"project:cleaned": (data: { projectId: string }) => void;
	"plan:saved": (file: StoredFile) => void;
	"step:saved": (file: StoredFile) => void;
	"output:completed": (data: {
		finalResult: StoredFile;
		reflection: StoredFile;
	}) => void;
}

export interface ProjectStructure {
	projectDir: string;
	stepsDir: string;
	outputDir: string;
}

export interface OutputPaths {
	planPath: string;
	currentStepPath: string;
	finalResultPath: string;
	reflectionPath: string;
}

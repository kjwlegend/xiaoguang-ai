import { FileMetadata, StoredFile, FileType } from "../storage/types";
import { ExecutionResult } from "../execution/types";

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
	metadata?: Partial<FileMetadata>;
	filePath?: string;
}

export interface FileOperation {
	operation: "create" | "update" | "append";
	path: string;
	content: string;
	metadata: {
		taskId: string;
		stepId: string;
		timestamp: number;
	};
}

export interface OutputService {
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

	on<E extends keyof OutputEvents>(
		event: E,
		listener: (data: OutputEvents[E]) => void,
	): this;
	emit<E extends keyof OutputEvents>(
		event: E,
		...args: Parameters<OutputEvents[E]>
	): boolean;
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
}

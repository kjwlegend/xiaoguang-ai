import type { StoredFile } from "../../storage/types";
import type { FileMetadata } from "../../storage/types";

export interface IWorkspaceFileSystem {
	// 基础文件操作
	saveFile(path: string, file: StoredFile): Promise<void>;
	readFile(path: string): Promise<string>;
	deleteFile(path: string): Promise<void>;
	listFiles(): Promise<StoredFile[]>;

	// 元数据操作
	getMetadata(path: string): Promise<FileMetadata | null>;
	updateMetadata(path: string, metadata: Partial<FileMetadata>): Promise<void>;

	// 文件树操作
	buildFileTree(): Promise<void>;
	getFileTree(): Promise<StoredFile[]>;

	// 工具方法
	exists(path: string): Promise<boolean>;
	isDirectory(path: string): Promise<boolean>;
}

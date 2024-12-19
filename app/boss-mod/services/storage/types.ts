// First, define the event types
type StorageEvent = "error" | "change" | "ready";

export interface StorageEventMap {
	error: Error;
	change: void;
	ready: void;
}

export interface StorageOptions {
	namespace?: string;
	expireIn?: number; // 过期时间(ms)
}

export type FileType = "markdown" | "api" | "technical" | "report";

export interface FileMetadata {
	title: string;
	type: FileType;
	tags: string[];
	created: number;
	updated: number;
	version: string;
	author?: string;
	status: "draft" | "published";
}

export interface StoredFile {
	id: string;
	path: string;
	content: string;
	metadata: FileMetadata;
	sections?: FileSection[];
	lastModified: number;
}

export interface FileSection {
	id: string;
	title: string;
	content: string;
	order: number;
	parentId?: string;
}

export interface StorageService {
	// 文件存储
	saveFile(path: string, content: string | Blob | StoredFile): Promise<void>;
	readFile(path: string): Promise<StoredFile>;
	deleteFile(path: string): Promise<void>;
	listFiles(options?: {
		prefix?: string;
		type?: FileType;
	}): Promise<StoredFile[]>;

	// 状态存储
	setState(key: string, value: any, options?: StorageOptions): Promise<void>;
	getState<T>(key: string): Promise<T | null>;
	removeState(key: string): Promise<void>;

	// 批量操作
	transaction<T>(operations: () => Promise<T>): Promise<T>;

	// 清理
	clear(namespace?: string): Promise<void>;
}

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

export type FileType =
	| "markdown"
	| "code"
	| "ppt"
	| "pdf"
	| "docx"
	| "csv"
	| "json"
	| "html"
	| "txt"
	| "image"
	| "video"
	| "audio"
	| "document"
	| "other";

export interface FileMetadata {
	title: string;
	type: FileType;
	tags: string[];
	created: number;
	updated: number;
	version: string;
	size: number;
	isDirectory?: boolean; // 标记是否为目录
	contentType?: string; // 用于标识内容类型
}

export interface StoredFile {
	id: string;
	path: string; // 使用路径作为主要的组织结构
	content: string; // 确保这是必需的
	metadata: FileMetadata;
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

	// Directory operations
	createDirectory(path: string): Promise<void>;
	listDirectory(path: string): Promise<StoredFile[]>;
	deleteDirectory(path: string, recursive?: boolean): Promise<void>;
	exists(path: string): Promise<boolean>;
	isDirectory(path: string): Promise<boolean>;
}

// 添加路径相关的工具类型
export interface PathInfo {
	fullPath: string;
	name: string;
	parentPath: string;
	extension: string;
	isRoot: boolean;
}

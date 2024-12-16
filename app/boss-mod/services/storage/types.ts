// First, define the event types
type StorageEvent = "error" | "change" | "ready";

// Then define the event map
export interface StorageEventMap {
	error: Error;
	change: void;
	ready: void;
}

export interface StorageOptions {
	namespace?: string;
	expireIn?: number; // 过期时间(ms)
}

export interface StorageService {
	// 文件存储
	saveFile(path: string, content: string | Blob): Promise<void>;
	readFile(path: string): Promise<string | Blob>;
	deleteFile(path: string): Promise<void>;
	listFiles(prefix?: string): Promise<string[]>;

	// 状态存储
	setState(key: string, value: any, options?: StorageOptions): Promise<void>;
	getState<T>(key: string): Promise<T | null>;
	removeState(key: string): Promise<void>;

	// 批量操作
	transaction<T>(operations: () => Promise<T>): Promise<T>;

	// 清理
	clear(namespace?: string): Promise<void>;
}

export interface StorageMetadata {
	size: number;
	lastModified: number;
	type: string;
}

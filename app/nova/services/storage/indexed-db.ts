import { openDB, type IDBPDatabase } from "idb";
import {
	type StorageService,
	type StorageOptions,
	StorageEventMap,
	StoredFile,
	FileType,
	PathInfo,
} from "./types";
import { EventEmitter } from "events";
import { nanoid } from "nanoid";
const DB_NAME = "boss-mod-storage";
const DB_VERSION = 3;

export class IndexedDBStorage extends EventEmitter implements StorageService {
	private db: Promise<IDBPDatabase>;

	constructor() {
		super();
		this.db = this.initDB();
	}
	on<E extends keyof StorageEventMap>(
		event: E,
		listener: (data: StorageEventMap[E]) => void,
	): this {
		return super.on(event, listener);
	}
	public async initDB() {
		return openDB(DB_NAME, DB_VERSION, {
			upgrade(db, oldVersion, newVersion) {
				// 删除旧的 documents store
				if (db.objectStoreNames.contains("documents")) {
					db.deleteObjectStore("documents");
				}
				if (db.objectStoreNames.contains("document_versions")) {
					db.deleteObjectStore("document_versions");
				}

				// 文件存储
				if (!db.objectStoreNames.contains("files")) {
					const fileStore = db.createObjectStore("files", { keyPath: "path" });
					fileStore.createIndex("type", "metadata.type");
					fileStore.createIndex("updated", "metadata.updated");
					fileStore.createIndex("id", "id", { unique: true });
				}

				// 状态存储
				if (!db.objectStoreNames.contains("states")) {
					db.createObjectStore("states", { keyPath: "key" });
				}
			},
		});
	}

	async saveFile(
		path: string,
		content: string | Blob | StoredFile,
	): Promise<void> {
		const db = await this.db;
		const tx = db.transaction("files", "readwrite");
		const store = tx.objectStore("files");

		if (content instanceof Blob || typeof content === "string") {
			// 处理普通文件内容
			await store.put({
				path,
				content,
				lastModified: Date.now(),
			});
		} else {
			// 处理 OutputDocument
			await store.put({
				...content,
				path,
				lastModified: Date.now(),
			});
		}
		await tx.done;
	}

	async readFile(path: string): Promise<StoredFile> {
		const db = await this.db;
		const tx = db.transaction("files", "readonly");
		const store = tx.objectStore("files");

		const file = await store.get(path);
		if (!file) throw new Error(`File not found: ${path}`);

		return file;
	}

	async deleteFile(path: string): Promise<void> {
		const db = await this.db;
		const tx = db.transaction("files", "readwrite");
		const store = tx.objectStore("files");

		await store.delete(path);
		await tx.done;
	}

	async listFiles(options?: {
		prefix?: string;
		type?: FileType;
	}): Promise<StoredFile[]> {
		const db = await this.db;
		const tx = db.transaction("files", "readonly");
		const store = tx.objectStore("files");

		let files: StoredFile[];

		if (options?.type) {
			const index = store.index("type");
			files = await index.getAll(options.type);
		} else {
			files = await store.getAll();
		}

		if (options?.prefix) {
			return files.filter((f) => f.path.startsWith(options.prefix!));
		}

		return files;
	}

	async setState(key: string, value: any): Promise<void> {
		const db = await this.db;
		const tx = db.transaction("states", "readwrite");
		const store = tx.objectStore("states");

		await store.put({
			key,
			value: this.sanitizeForStorage(value),
			timestamp: Date.now(),
		});

		// console.log(`[Storage] State saved for key: ${key}`, value);
	}

	async getState<T>(key: string): Promise<T | null> {
		const db = await this.db;
		const tx = db.transaction("states", "readonly");
		const store = tx.objectStore("states");

		const state = await store.get(key);
		if (!state) {
			console.log(`[Storage] No state found for key: ${key}`);
			return null;
		}

		// console.log(`[Storage] State loaded for key: ${key}`, state.value);
		return state.value as T;
	}

	async removeState(key: string): Promise<void> {
		const db = await this.db;
		const tx = db.transaction("states", "readwrite");
		const store = tx.objectStore("states");

		await store.delete(key);
	}

	async transaction<T>(operations: () => Promise<T>): Promise<T> {
		const db = await this.db;
		const tx = db.transaction(["files", "states"], "readwrite");

		try {
			const result = await operations();
			await tx.done;
			return result;
		} catch (error) {
			tx.abort();
			throw error;
		}
	}

	async clear(namespace?: string): Promise<void> {
		const db = await this.db;
		const tx = db.transaction(["files", "states"], "readwrite");

		if (namespace) {
			// 只清理指定命名空间的数据
			const stateStore = tx.objectStore("states");
			const states = await stateStore.getAllKeys();
			for (const key of states) {
				if (key.toString().startsWith(`${namespace}:`)) {
					await stateStore.delete(key);
				}
			}

			const fileStore = tx.objectStore("files");
			const files = await fileStore.getAllKeys();
			for (const path of files) {
				if (path.toString().startsWith(`${namespace}/`)) {
					await fileStore.delete(path);
				}
			}
		} else {
			// 清理所有数据
			await tx.objectStore("files").clear();
			await tx.objectStore("states").clear();
		}
	}

	/**
	 * Parses a file path into its components.
	 * @param path - The file path to parse
	 * @returns PathInfo object containing path components
	 * - fullPath: Normalized complete path
	 * - name: File/directory name
	 * - parentPath: Path of parent directory
	 * - extension: File extension (empty for directories)
	 * - isRoot: Whether this is the root path
	 */
	private parsePath(path: string): PathInfo {
		const normalized = this.normalizePath(path);
		// 获取路径中的文件/目录名称
		const name = normalized.split("/").pop() || "";
		// 获取父目录路径
		const parentPath = normalized.substring(0, normalized.lastIndexOf("/"));
		// 获取文件扩展名,如果是目录则为空字符串
		const extension = name.includes(".") ? name.split(".").pop() || "" : "";

		return {
			fullPath: normalized,
			name,
			parentPath,
			extension,
			isRoot: normalized === "" || normalized === "/",
		};
	}

	/**
	 * Creates a new directory at the specified path.
	 * Will recursively create parent directories if they don't exist.
	 * Directories are stored as special StoredFile objects with isDirectory=true.
	 *
	 * @param path - Path where directory should be created
	 * @throws Error if directory creation fails
	 */
	async createDirectory(path: string): Promise<void> {
		const pathInfo = this.parsePath(path);

		// Ensure parent directory exists by recursively creating it if needed
		if (!pathInfo.isRoot) {
			const parentExists = await this.exists(pathInfo.parentPath);
			if (!parentExists) {
				await this.createDirectory(pathInfo.parentPath);
			}
		}

		// Create directory entry as a special StoredFile
		const dirFile: StoredFile = {
			id: nanoid(),
			path: pathInfo.fullPath,
			content: "",
			metadata: {
				title: pathInfo.name,
				type: "directory" as FileType,
				tags: [],
				created: Date.now(),
				updated: Date.now(),
				version: "1.0.0",
				isDirectory: true,
				size: 0,
			},
			lastModified: Date.now(),
		};

		await this.saveFile(pathInfo.fullPath, dirFile);
	}

	async listDirectory(path: string): Promise<StoredFile[]> {
		const pathInfo = this.parsePath(path);
		const files = await this.listFiles();

		return files.filter((file) => {
			const filePathInfo = this.parsePath(file.path);
			return filePathInfo.parentPath === pathInfo.fullPath;
		});
	}

	async getDirectoryTree(path: string = "/"): Promise<StoredFile[]> {
		const files = await this.listFiles();
		return this.buildTree(files, path);
	}

	private buildTree(files: StoredFile[], rootPath: string): StoredFile[] {
		const normalizedRoot = this.normalizePath(rootPath);

		return files.filter((file) => {
			const pathInfo = this.parsePath(file.path);
			return pathInfo.parentPath === normalizedRoot;
		});
	}

	async exists(path: string): Promise<boolean> {
		try {
			await this.readFile(path);
			return true;
		} catch {
			return false;
		}
	}

	async isDirectory(path: string): Promise<boolean> {
		try {
			const file = await this.readFile(path);
			return Boolean(file.metadata.isDirectory);
		} catch {
			return false;
		}
	}

	async deleteDirectory(path: string, recursive = false): Promise<void> {
		const pathInfo = this.parsePath(path);
		const contents = await this.listDirectory(path);

		if (!recursive && contents.length > 0) {
			throw new Error("Directory not empty");
		}

		// 递归删除子内容
		for (const item of contents) {
			if (item.metadata.isDirectory) {
				await this.deleteDirectory(item.path, true);
			} else {
				await this.deleteFile(item.path);
			}
		}

		// 删除目录本身
		await this.deleteFile(path);
	}

	private normalizePath(path: string): string {
		return (
			path
				.replace(/\/+/g, "/") // 替换多个斜杠为单个
				.replace(/^\//, "") // 移除开头的斜杠
				.replace(/\/$/, "") || // 移除结尾的斜杠
			"/"
		); // 如果为空则返回根路径
	}

	private sanitizeForStorage(data: any): any {
		if (Array.isArray(data)) {
			return data.map((item) => this.sanitizeForStorage(item));
		}

		if (data && typeof data === "object") {
			const cleanObject: Record<string, any> = {};
			for (const [key, value] of Object.entries(data)) {
				if (value !== undefined && !(value instanceof Function)) {
					cleanObject[key] = this.sanitizeForStorage(value);
				}
			}
			return cleanObject;
		}

		return data;
	}
}

// 导出单例
export const storage = new IndexedDBStorage();

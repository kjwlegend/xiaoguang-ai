import { openDB, type IDBPDatabase } from "idb";
import { type StorageService, type StorageOptions } from "./types";

const DB_NAME = "boss-mod-storage";
const DB_VERSION = 1;

export class IndexedDBStorage implements StorageService {
	private db: Promise<IDBPDatabase>;

	constructor() {
		this.db = this.initDB();
	}

	private async initDB() {
		return openDB(DB_NAME, DB_VERSION, {
			upgrade(db: IDBPDatabase) {
				// 文件存储
				if (!db.objectStoreNames.contains("files")) {
					db.createObjectStore("files", { keyPath: "path" });
				}

				// 状态存储
				if (!db.objectStoreNames.contains("states")) {
					db.createObjectStore("states", { keyPath: "key" });
				}
			},
		});
	}

	async saveFile(path: string, content: string | Blob): Promise<void> {
		const db = await this.db;
		const tx = db.transaction("files", "readwrite");
		const store = tx.objectStore("files");

		await store.put({
			path,
			content,
			lastModified: Date.now(),
		});
	}

	async readFile(path: string): Promise<string | Blob> {
		const db = await this.db;
		const tx = db.transaction("files", "readonly");
		const store = tx.objectStore("files");

		const file = await store.get(path);
		if (!file) throw new Error(`File not found: ${path}`);

		return file.content;
	}

	async deleteFile(path: string): Promise<void> {
		const db = await this.db;
		const tx = db.transaction("files", "readwrite");
		const store = tx.objectStore("files");

		await store.delete(path);
	}

	async listFiles(prefix?: string): Promise<string[]> {
		const db = await this.db;
		const tx = db.transaction("files", "readonly");
		const store = tx.objectStore("files");

		const files = await store.getAll();
		return files
			.map((f) => f.path)
			.filter((path) => !prefix || path.startsWith(prefix));
	}

	async setState(
		key: string,
		value: any,
		options?: StorageOptions,
	): Promise<void> {
		const db = await this.db;
		const tx = db.transaction("states", "readwrite");
		const store = tx.objectStore("states");

		await store.put({
			key: options?.namespace ? `${options.namespace}:${key}` : key,
			value,
			expireAt: options?.expireIn ? Date.now() + options.expireIn : undefined,
		});
	}

	async getState<T>(key: string): Promise<T | null> {
		const db = await this.db;
		const tx = db.transaction("states", "readonly");
		const store = tx.objectStore("states");

		const state = await store.get(key);
		if (!state) return null;

		// 检查是否过期
		if (state.expireAt && Date.now() > state.expireAt) {
			await this.removeState(key);
			return null;
		}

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
}

// 导出单例
export const storage = new IndexedDBStorage();

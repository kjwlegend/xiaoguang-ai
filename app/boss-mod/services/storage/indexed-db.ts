import { openDB, type IDBPDatabase } from "idb";
import {
	type StorageService,
	type StorageOptions,
	StorageEventMap,
} from "./types";
import { EventEmitter } from "events";
const DB_NAME = "boss-mod-storage";
const DB_VERSION = 1;

interface StoredFile {
	path: string;
	content: string | Blob;
	lastModified: number;
}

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
			.map((f: StoredFile) => f.path)
			.filter((path: string) => !prefix || path.startsWith(prefix));
	}

	async setState(key: string, value: any): Promise<void> {
		const db = await this.db;
		const tx = db.transaction("states", "readwrite");
		const store = tx.objectStore("states");

		await store.put({
			key,
			value,
			timestamp: Date.now(),
		});

		console.log(`[Storage] State saved for key: ${key}`, value);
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

		console.log(`[Storage] State loaded for key: ${key}`, state.value);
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

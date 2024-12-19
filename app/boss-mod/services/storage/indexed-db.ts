import { openDB, type IDBPDatabase } from "idb";
import {
	type StorageService,
	type StorageOptions,
	StorageEventMap,
	StoredFile,
	FileType,
} from "./types";
import { EventEmitter } from "events";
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

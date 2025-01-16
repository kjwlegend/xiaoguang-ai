import type { IWorkspaceFileSystem, IWorkspaceEventManager } from "../types";
import { type StoredFile, type FileMetadata } from "../../storage/types";
import { storage } from "../../storage/indexed-db";

export class WorkspaceFileSystem implements IWorkspaceFileSystem {
	constructor(private eventManager: IWorkspaceEventManager) {}

	private fileTree: StoredFile[] = [];

	async saveFile(path: string, content: string): Promise<void> {
		try {
			// 确保路径规范化
			const normalizedPath = this.normalizePath(path);

			// 获取或创建元数据
			const existingFile = await storage.readFile(normalizedPath);
			const metadata: FileMetadata = existingFile?.metadata || {
				created: Date.now(),
				type: this.getFileType(path),
				size: new Blob([content]).size,
			};

			metadata.updated = Date.now();

			// 保存文件
			const file: StoredFile = {
				id: crypto.randomUUID(),
				path: normalizedPath,
				content,
				metadata,
				lastModified: Date.now(),
			};

			await storage.saveFile(normalizedPath, file);
			await this.buildFileTree();

			this.eventManager.emit("file:saved", file);
		} catch (error) {
			console.error("[WorkspaceFileSystem] Failed to save file:", error);
			throw error;
		}
	}

	async readFile(path: string): Promise<string> {
		try {
			const normalizedPath = this.normalizePath(path);
			const file = await storage.readFile(normalizedPath);

			if (!file) {
				throw new Error(`File not found: ${path}`);
			}

			return file.content;
		} catch (error) {
			console.error("[WorkspaceFileSystem] Failed to read file:", error);
			throw error;
		}
	}

	async deleteFile(path: string): Promise<void> {
		try {
			const normalizedPath = this.normalizePath(path);
			await storage.deleteFile(normalizedPath);
			await this.buildFileTree();

			this.eventManager.emit("file:deleted", normalizedPath);
		} catch (error) {
			console.error("[WorkspaceFileSystem] Failed to delete file:", error);
			throw error;
		}
	}

	async listFiles(): Promise<StoredFile[]> {
		try {
			return await storage.listFiles();
		} catch (error) {
			console.error("[WorkspaceFileSystem] Failed to list files:", error);
			throw error;
		}
	}

	async getMetadata(path: string): Promise<FileMetadata | null> {
		try {
			const normalizedPath = this.normalizePath(path);
			const file = await storage.readFile(normalizedPath);
			return file?.metadata || null;
		} catch (error) {
			console.error("[WorkspaceFileSystem] Failed to get metadata:", error);
			throw error;
		}
	}

	async updateMetadata(
		path: string,
		metadata: Partial<FileMetadata>,
	): Promise<void> {
		try {
			const normalizedPath = this.normalizePath(path);
			const file = await storage.readFile(normalizedPath);

			if (!file) {
				throw new Error(`File not found: ${path}`);
			}

			const updatedMetadata = {
				...file.metadata,
				...metadata,
				updated: Date.now(),
			};

			await storage.saveFile(normalizedPath, {
				...file,
				metadata: updatedMetadata,
			});

			await this.buildFileTree();
		} catch (error) {
			console.error("[WorkspaceFileSystem] Failed to update metadata:", error);
			throw error;
		}
	}

	async buildFileTree(): Promise<void> {
		try {
			const files = await this.listFiles();
			this.fileTree = this.organizeFileTree(files);
			this.eventManager.emit("file:updated", this.fileTree);
		} catch (error) {
			console.error("[WorkspaceFileSystem] Failed to build file tree:", error);
			throw error;
		}
	}

	async getFileTree(): Promise<StoredFile[]> {
		return this.fileTree;
	}

	async exists(path: string): Promise<boolean> {
		try {
			const normalizedPath = this.normalizePath(path);
			const file = await storage.readFile(normalizedPath);
			return !!file;
		} catch {
			return false;
		}
	}

	async isDirectory(path: string): Promise<boolean> {
		const normalizedPath = this.normalizePath(path);
		const files = await this.listFiles();
		return files.some(
			(file) =>
				file.path.startsWith(normalizedPath) && file.path !== normalizedPath,
		);
	}

	// 辅助方法
	private normalizePath(path: string): string {
		return path.replace(/\\/g, "/").replace(/\/+/g, "/").replace(/^\//, "");
	}

	private getFileType(path: string): string {
		const ext = path.split(".").pop()?.toLowerCase() || "";
		const typeMap: Record<string, string> = {
			md: "markdown",
			json: "json",
			ts: "typescript",
			js: "javascript",
			txt: "text",
		};
		return typeMap[ext] || "unknown";
	}

	private organizeFileTree(files: StoredFile[]): StoredFile[] {
		// 按路径排序
		return files.sort((a, b) => {
			const pathA = a.path.toLowerCase();
			const pathB = b.path.toLowerCase();
			if (pathA < pathB) return -1;
			if (pathA > pathB) return 1;
			return 0;
		});
	}
}

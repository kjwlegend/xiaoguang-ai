import { EmbeddingService } from "./types";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";

export class APIEmbeddingService implements EmbeddingService {
	private apiUrl: string;
	private cache: Map<string, number[]>;
	private readonly textSplitter: RecursiveCharacterTextSplitter;

	constructor() {
		this.apiUrl = "/api/embedding";
		this.cache = new Map();
		this.textSplitter = new RecursiveCharacterTextSplitter({
			chunkSize: 500,
			chunkOverlap: 50,
			separators: ["\n\n", "\n", " ", ""], // 按照段落、行、空格、字符分割
		});
	}

	async embedText(text: string): Promise<number[]> {
		try {
			// 分割文本
			const chunks = await this.textSplitter.splitText(text);

			// 对每个chunk进行embedding
			const embeddings = await Promise.all(
				chunks.map((chunk) => this.getEmbedding(chunk)),
			);

			// 如果有多个embedding，计算平均值
			if (embeddings.length > 1) {
				const avgEmbedding = new Array(embeddings[0].length).fill(0);
				for (const embedding of embeddings) {
					for (let i = 0; i < embedding.length; i++) {
						avgEmbedding[i] += embedding[i];
					}
				}
				return avgEmbedding.map((val) => val / embeddings.length);
			}

			return embeddings[0];
		} catch (error) {
			console.error("[Embedding] Error:", error);
			throw error;
		}
	}

	private async getEmbedding(text: string): Promise<number[]> {
		const cacheKey = this.generateCacheKey(text);
		if (this.cache.has(cacheKey)) {
			return this.cache.get(cacheKey)!;
		}

		const embedding = await this.fetchEmbedding(text);
		this.cache.set(cacheKey, embedding);
		return embedding;
	}

	private generateCacheKey(text: string): string {
		// 使用更可靠的缓存键生成方法
		return `${text.length}-${text.slice(0, 100)}`;
	}

	private async fetchEmbedding(text: string): Promise<number[]> {
		try {
			console.log(
				"[APIEmbeddingService] Fetching embedding for text:",
				text.slice(0, 50),
			);

			const response = await fetch(this.apiUrl, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ text }),
			});

			const data = await response.json();

			// 记录响应数据以便调试
			console.log("[APIEmbeddingService] Response data:", {
				status: response.status,
				ok: response.ok,
				data: data,
			});

			if (!response.ok) {
				throw new Error(
					`Embedding request failed: ${data.details || data.error || response.statusText}`,
				);
			}

			if (!data.embedding) {
				throw new Error("Missing embedding in response");
			}

			return data.embedding;
		} catch (error) {
			console.error("[APIEmbeddingService] embedText error:", {
				error,
				text: text.slice(0, 50),
			});
			throw error;
		}
	}

	async embedBatch(texts: string[]): Promise<number[][]> {
		if (!texts.length) {
			throw new Error("Empty texts array provided for batch embedding");
		}

		try {
			console.log(
				"[APIEmbeddingService] Fetching batch embeddings for",
				texts.length,
				"texts",
			);

			const response = await fetch(this.apiUrl, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ texts, isBatch: true }),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(
					data.details || data.error || "Failed to generate batch embeddings",
				);
			}

			if (!data.embeddings || !Array.isArray(data.embeddings)) {
				throw new Error("Invalid batch embedding response format");
			}

			return data.embeddings;
		} catch (error) {
			console.error("[APIEmbeddingService] embedBatch error:", error);
			throw error;
		}
	}
}

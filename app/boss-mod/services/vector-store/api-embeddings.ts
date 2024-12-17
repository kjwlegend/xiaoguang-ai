import { EmbeddingService } from "./types";

export class APIEmbeddingService implements EmbeddingService {
	private apiUrl: string;
	private cache: Map<string, number[]>;

	constructor() {
		this.apiUrl = "/api/embedding";
		this.cache = new Map();
	}

	async embedText(text: string): Promise<number[]> {
		if (!text) {
			throw new Error("Empty text provided for embedding");
		}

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
				body: JSON.stringify({ texts: text, isBatch: false }),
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

			if (!data.embeddings) {
				throw new Error("Missing embeddings in response");
			}

			// 验证嵌入向量的格式
			if (!Array.isArray(data.embeddings)) {
				throw new Error("Invalid embedding format: expected array");
			}

			// 对于非批量请求，我们期望得到一个数字数组
			if (Array.isArray(data.embeddings[0])) {
				throw new Error("Invalid embedding format: expected single vector");
			}

			return data.embeddings;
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

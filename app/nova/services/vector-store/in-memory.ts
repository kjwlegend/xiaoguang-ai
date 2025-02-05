import { VectorStoreService } from "./types";

interface VectorEntry {
	id: string;
	vector: number[];
	metadata?: Record<string, any>;
}

export class InMemoryVectorStore implements VectorStoreService {
	private vectors: VectorEntry[] = [];

	async initialize(): Promise<void> {
		// No initialization needed for in-memory store
	}

	async addVector(
		id: string,
		vector: number[],
		metadata?: Record<string, any>,
	): Promise<void> {
		// Remove existing vector with same ID if exists
		this.vectors = this.vectors.filter((v) => v.id !== id);
		this.vectors.push({ id, vector, metadata });
	}

	async searchVectors(
		queryVector: number[],
		limit = 10,
	): Promise<Array<{ id: string; score: number }>> {
		return this.vectors
			.map((entry) => ({
				id: entry.id,
				score: this.cosineSimilarity(queryVector, entry.vector),
			}))
			.sort((a, b) => b.score - a.score)
			.slice(0, limit);
	}

	async deleteVector(id: string): Promise<void> {
		this.vectors = this.vectors.filter((v) => v.id !== id);
	}

	async clear(): Promise<void> {
		this.vectors = [];
	}

	private cosineSimilarity(a: number[], b: number[]): number {
		const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
		const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
		const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
		return dotProduct / (magnitudeA * magnitudeB);
	}
}

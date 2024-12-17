export interface VectorStoreService {
	initialize(): Promise<void>;
	addVector(
		id: string,
		vector: number[],
		metadata?: Record<string, any>,
	): Promise<void>;
	searchVectors(
		vector: number[],
		limit?: number,
	): Promise<Array<{ id: string; score: number }>>;
	deleteVector(id: string): Promise<void>;
	clear(): Promise<void>;
}

export interface EmbeddingService {
	embedText(text: string): Promise<number[]>;
	embedBatch(texts: string[]): Promise<number[][]>;
}

interface CacheEntry {
	result: any;
	timestamp: number;
	expiresIn: number; // 过期时间（毫秒）
}

export class ToolResultCache {
	private cache = new Map<string, CacheEntry>();

	// 生成缓存键
	private generateCacheKey(toolId: string, params: any): string {
		return `${toolId}:${JSON.stringify(params)}`;
	}

	// 获取缓存结果
	get(toolId: string, params: any): any | null {
		const key = this.generateCacheKey(toolId, params);
		const entry = this.cache.get(key);

		if (!entry) return null;

		// 检查是否过期
		if (Date.now() - entry.timestamp > entry.expiresIn) {
			this.cache.delete(key);
			return null;
		}

		return entry.result;
	}

	// 设置缓存
	set(
		toolId: string,
		params: any,
		result: any,
		expiresIn: number = 5 * 60 * 1000,
	): void {
		const key = this.generateCacheKey(toolId, params);
		this.cache.set(key, {
			result,
			timestamp: Date.now(),
			expiresIn,
		});
	}

	// 清除缓存
	clear(): void {
		this.cache.clear();
	}
}

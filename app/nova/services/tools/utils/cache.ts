import { LRUCache } from "lru-cache";

interface CacheConfig {
	max: number; // 最大缓存项数
	ttl: number; // 缓存时间(ms)
}

const caches = new Map<string, LRUCache<string, any>>();

export function getCache(key: string, config: CacheConfig) {
	if (!caches.has(key)) {
		const cache = new LRUCache<string, any>({
			max: config.max,
			ttl: config.ttl,
		});
		caches.set(key, cache);
	}
	return caches.get(key)!;
}

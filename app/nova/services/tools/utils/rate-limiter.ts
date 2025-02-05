import { RateLimiter } from "limiter";

interface RateLimitConfig {
	tokensPerInterval: number;
	interval: "second" | "minute" | "hour";
	maxWaitTime?: number; // 最大等待时间(ms)
}

const rateLimiters = new Map<string, RateLimiter>();

export function getRateLimiter(
	key: string,
	config: RateLimitConfig,
): RateLimiter {
	if (!rateLimiters.has(key)) {
		const limiter = new RateLimiter({
			tokensPerInterval: config.tokensPerInterval,
			interval: config.interval,
		});
		rateLimiters.set(key, limiter);
	}
	return rateLimiters.get(key)!;
}

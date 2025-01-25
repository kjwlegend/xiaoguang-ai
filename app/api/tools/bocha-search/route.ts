import { NextResponse } from "next/server";
import axios from "axios";
import { getRateLimiter } from "@/app/boss-mod/services/tools/utils/rate-limiter";
import { getCache } from "@/app/boss-mod/services/tools/utils/cache";
import { withRetry } from "@/app/boss-mod/services/tools/utils/retry";

const bochaLimiter = getRateLimiter("bocha", {
	tokensPerInterval: 10,
	interval: "minute",
});

const bochaCache = getCache("bocha", {
	max: 100,
	ttl: 1000 * 60 * 15, // 15分钟缓存
});

export async function POST(request: Request) {
	try {
		const {
			query,
			freshness = "noLimit",
			answer = true,
			stream = false,
		} = await request.json();

		if (!query) {
			return NextResponse.json(
				{ error: "Query parameter is required" },
				{ status: 400 },
			);
		}

		// 对于流式响应不使用缓存
		if (!stream) {
			const cacheKey = `bocha:${query}:${freshness}:${answer}`;
			const cached = bochaCache.get(cacheKey);
			if (cached) return NextResponse.json(cached);
		}

		await bochaLimiter.removeTokens(1);

		const data = await withRetry(
			async () => {
				const response = await axios.post(
					"https://api.bochaai.com/v1/ai-search",
					{
						query,
						freshness,
						answer,
						stream,
					},
					{
						headers: {
							Authorization: `Bearer ${process.env.BOCHA_API_KEY}`,
							"Content-Type": "application/json",
							Connection: "keep-alive",
							Accept: "*/*",
						},
						timeout: 30000,
					},
				);

				return response.data;
			},
			{
				maxAttempts: 3,
				delayMs: 1000,
				backoffFactor: 2,
				shouldRetry: (error) => {
					const status = (error as any).response?.status;
					return status >= 500 || status === 429;
				},
			},
		);

		// 只缓存非流式响应
		if (!stream) {
			const cacheKey = `bocha:${query}:${freshness}:${answer}`;
			bochaCache.set(cacheKey, data);
		}

		return NextResponse.json(data);
	} catch (error) {
		console.error("[Bocha Search API] Error:", error);
		return NextResponse.json(
			{ error: (error as Error).message },
			{ status: 500 },
		);
	}
}

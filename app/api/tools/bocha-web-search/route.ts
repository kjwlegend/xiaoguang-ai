import { NextResponse } from "next/server";
import axios from "axios";
import { getRateLimiter } from "@/app/boss-mod/services/tools/utils/rate-limiter";
import { getCache } from "@/app/boss-mod/services/tools/utils/cache";
import { withRetry } from "@/app/boss-mod/services/tools/utils/retry";

const webSearchLimiter = getRateLimiter("bocha-web", {
	tokensPerInterval: 10,
	interval: "minute",
});

const webSearchCache = getCache("bocha-web", {
	max: 100,
	ttl: 1000 * 60 * 15, // 15分钟缓存
});

export async function POST(request: Request) {
	try {
		const {
			query,
			freshness = "noLimit",
			summary = true,
			count = 10,
			category,
			page = 1,
		} = await request.json();

		if (!query) {
			return NextResponse.json(
				{ error: "Query parameter is required" },
				{ status: 400 },
			);
		}

		const cacheKey = `bocha-web:${query}:${freshness}:${summary}:${count}:${category}:${page}`;
		const cached = webSearchCache.get(cacheKey);
		if (cached) return NextResponse.json(cached);

		await webSearchLimiter.removeTokens(1);

		const data = await withRetry(
			async () => {
				const response = await axios.post(
					"https://api.bochaai.com/v1/web-search",
					{
						query,
						freshness,
						summary,
						count,
						category,
						page,
					},
					{
						headers: {
							Authorization: `Bearer ${process.env.BOCHA_API_KEY}`,
							"Content-Type": "application/json",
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

		webSearchCache.set(cacheKey, data);
		return NextResponse.json(data);
	} catch (error) {
		console.error("[Bocha Web Search API] Error:", error);
		return NextResponse.json(
			{ error: (error as Error).message },
			{ status: 500 },
		);
	}
}

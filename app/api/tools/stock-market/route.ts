import { NextResponse } from "next/server";
import axios from "axios";
import { getRateLimiter } from "@/app/boss-mod/services/tools/utils/rate-limiter";
import { getCache } from "@/app/boss-mod/services/tools/utils/cache";
import { withRetry } from "@/app/boss-mod/services/tools/utils/retry";
import { ApiKeyManager } from "@/app/boss-mod/services/tools/utils/api-key-manager";

const stockLimiter = getRateLimiter("stock", {
	tokensPerInterval: 5,
	interval: "minute",
});

const stockCache = getCache("stock", {
	max: 100,
	ttl: 1000 * 60 * 5, // 5分钟缓存
});

// 创建 API key 管理器实例
const alphaVantageKeyManager = new ApiKeyManager(
	process.env.ALPHA_VANTAGE_API_KEY || "",
	5, // 每分钟 5 次请求限制
);

async function getStockQuote(symbol: string) {
	const url = `https://www.alphavantage.co/query`;
	const apiKey = alphaVantageKeyManager.getNextKey();

	const params = {
		function: "GLOBAL_QUOTE",
		symbol,
		apikey: apiKey,
	};

	const response = await axios.get(url, { params });
	return response.data;
}

async function getYahooQuote(symbol: string) {
	const response = await axios.get(
		`https://query1.finance.yahoo.com/v8/finance/chart/${symbol}`,
	);
	return response.data;
}

export async function POST(request: Request) {
	try {
		const { symbol, type = "quote" } = await request.json();
		const cacheKey = `stock:${symbol}:${type}`;

		const cached = stockCache.get(cacheKey);
		if (cached) return NextResponse.json(cached);

		await stockLimiter.removeTokens(1);

		const data = await withRetry(
			async () => {
				let result;
				switch (type) {
					case "quote":
						// 尝试多个数据源
						try {
							result = await getStockQuote(symbol);
						} catch {
							result = await getYahooQuote(symbol);
						}
						break;
					case "news":
						result = await axios.get(`https://finnhub.io/api/v1/company-news`, {
							params: {
								symbol,
								token: process.env.FINNHUB_API_KEY,
							},
						});
						break;
					case "fundamentals":
						result = await axios.get(`https://finnhub.io/api/v1/stock/metric`, {
							params: {
								symbol,
								metric: "all",
								token: process.env.FINNHUB_API_KEY,
							},
						});
						break;
				}
				return result.data;
			},
			{
				maxAttempts: 3,
				delayMs: 1000,
				backoffFactor: 2,
			},
		);

		stockCache.set(cacheKey, data);
		return NextResponse.json(data);
	} catch (error) {
		console.error("[Stock Market API] Error:", error);
		return NextResponse.json(
			{ error: (error as Error).message },
			{ status: 500 },
		);
	}
}

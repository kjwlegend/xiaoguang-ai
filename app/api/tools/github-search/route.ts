import { NextResponse } from "next/server";
import axios from "axios";
import { getRateLimiter } from "@/app/boss-mod/services/tools/utils/rate-limiter";
import { getCache } from "@/app/boss-mod/services/tools/utils/cache";
import { withRetry } from "@/app/boss-mod/services/tools/utils/retry";

interface GitHubRepo {
	name: string;
	full_name: string;
	html_url: string;
	description: string;
	stargazers_count: number;
	forks_count: number;
	language: string;
	updated_at: string;
	topics?: string[];
	license?: {
		name: string;
		spdx_id: string;
	};
}

const githubLimiter = getRateLimiter("github", {
	tokensPerInterval: 30,
	interval: "minute",
	maxWaitTime: 5000,
});

const githubCache = getCache("github", {
	max: 100,
	ttl: 1000 * 60 * 15, // 15分钟缓存
});

async function makeGitHubRequest(url: string, params: Record<string, string>) {
	const headers = {
		Accept: "application/vnd.github.v3+json",
		...(process.env.GITHUB_TOKEN && {
			Authorization: `token ${process.env.GITHUB_TOKEN}`,
		}),
	};

	const response = await axios.get(url, {
		headers,
		params,
		timeout: 10000,
	});

	// 检查并记录 API 限制信息
	const rateLimit = {
		limit: response.headers["x-ratelimit-limit"],
		remaining: response.headers["x-ratelimit-remaining"],
		reset: response.headers["x-ratelimit-reset"],
	};

	console.log("[GitHub API] Rate Limit:", rateLimit);

	return response;
}

export async function POST(request: Request) {
	try {
		const {
			query,
			type = "search",
			language,
			sort = "stars",
		} = await request.json();

		const cacheKey = `github:${type}:${query || "trending"}:${language || "all"}:${sort}`;
		const cached = githubCache.get(cacheKey);
		if (cached) {
			return NextResponse.json({ results: cached });
		}

		await githubLimiter.removeTokens(1);

		const results = await withRetry(
			async () => {
				let searchQuery = "";
				const params: Record<string, string> = {
					sort,
					order: "desc",
					per_page: "10",
				};

				if (type === "trending") {
					// 获取热门项目
					searchQuery = "stars:>1000";
					if (language) {
						searchQuery += ` language:${language}`;
					}
					params.q = searchQuery;
				} else {
					// 搜索项目
					if (!query) {
						throw new Error("Query parameter is required for search");
					}
					searchQuery = query;
					if (language) {
						searchQuery += ` language:${language}`;
					}
					params.q = searchQuery;
				}

				const response = await makeGitHubRequest(
					"https://api.github.com/search/repositories",
					params,
				);

				const repos: GitHubRepo[] = response.data.items.map((item: any) => ({
					name: item.name,
					full_name: item.full_name,
					html_url: item.html_url,
					description: item.description,
					stargazers_count: item.stargazers_count,
					forks_count: item.forks_count,
					language: item.language,
					updated_at: item.updated_at,
					topics: item.topics,
					license: item.license && {
						name: item.license.name,
						spdx_id: item.license.spdx_id,
					},
				}));

				githubCache.set(cacheKey, repos);
				return repos;
			},
			{
				maxAttempts: 3,
				delayMs: 1000,
				backoffFactor: 2,
				shouldRetry: (error) => {
					const status = (error as any).response?.status;
					// 不要重试客户端错误（除了速率限制）
					if (status && status !== 429 && status < 500) {
						return false;
					}
					return true;
				},
			},
		);

		return NextResponse.json({
			results,
			total_count: results.length,
			query: query || "trending",
			language: language || "all",
			sort,
		});
	} catch (error) {
		console.error("[GitHub Search API] Error:", error);
		const status = (error as any).response?.status || 500;
		return NextResponse.json(
			{
				error: (error as Error).message,
				documentation_url: (error as any).response?.data?.documentation_url,
			},
			{ status },
		);
	}
}

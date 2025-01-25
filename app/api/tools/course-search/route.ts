import { NextResponse } from "next/server";
import axios from "axios";
import * as cheerio from "cheerio";
import { getRateLimiter } from "@/app/boss-mod/services/tools/utils/rate-limiter";
import { getCache } from "@/app/boss-mod/services/tools/utils/cache";
import { withRetry } from "@/app/boss-mod/services/tools/utils/retry";

interface CourseResult {
	title: string;
	url: string;
	platform: string;
	rating?: string;
	instructor?: string;
	price?: string;
	description?: string;
}

// 创建速率限制器
const courseraLimiter = getRateLimiter("coursera", {
	tokensPerInterval: 10,
	interval: "minute",
	maxWaitTime: 5000,
});

const udemyLimiter = getRateLimiter("udemy", {
	tokensPerInterval: 30,
	interval: "minute",
	maxWaitTime: 5000,
});

// 创建缓存
const courseCache = getCache("courses", {
	max: 100,
	ttl: 1000 * 60 * 30, // 30分钟缓存
});

async function searchCoursera(query: string): Promise<CourseResult[]> {
	const cacheKey = `coursera:${query}`;
	const cached = courseCache.get(cacheKey);
	if (cached) return cached;

	await courseraLimiter.removeTokens(1);

	const results = await withRetry(
		async () => {
			const response = await axios.get(
				`https://www.coursera.org/search?query=${encodeURIComponent(query)}`,
			);
			const $ = cheerio.load(response.data);
			const courses: CourseResult[] = [];

			// Coursera 的课程列表选择器可能需要根据实际DOM结构调整
			$(".cds-9.css-0").each((_, element) => {
				const $el = $(element);
				const title = $el.find("h2").text().trim();
				const url = "https://www.coursera.org" + $el.find("a").attr("href");
				const rating = $el.find(".ratings-text").text().trim();
				const instructor = $el.find(".partner-name").text().trim();

				if (title && url) {
					courses.push({
						title,
						url,
						platform: "Coursera",
						rating,
						instructor,
					});
				}
			});

			return courses;
		},
		{
			maxAttempts: 3,
			delayMs: 1000,
			backoffFactor: 2,
			shouldRetry: (error) => {
				// 根据错误类型决定是否重试
				return (
					error.message.includes("timeout") ||
					error.message.includes("rate limit")
				);
			},
		},
	);

	courseCache.set(cacheKey, results);
	return results;
}

async function searchUdemy(query: string): Promise<CourseResult[]> {
	const cacheKey = `udemy:${query}`;
	const cached = courseCache.get(cacheKey);
	if (cached) return cached;

	await udemyLimiter.removeTokens(1);

	const results = await withRetry(
		async () => {
			const response = await axios.get(
				`https://www.udemy.com/api-2.0/search-courses/?q=${encodeURIComponent(
					query,
				)}&ordering=relevance&page=1`,
				{
					headers: {
						Accept: "application/json",
						"Content-Type": "application/json",
						// 可以添加 Udemy API key 如果有的话
						...(process.env.UDEMY_CLIENT_ID && {
							Authorization: `Basic ${Buffer.from(
								`${process.env.UDEMY_CLIENT_ID}:${process.env.UDEMY_CLIENT_SECRET}`,
							).toString("base64")}`,
						}),
					},
					timeout: 5000, // 5秒超时
				},
			);

			if (!response.data?.results) {
				throw new Error("Invalid response from Udemy API");
			}

			const courses = response.data.results.map((course: any) => ({
				title: course.title,
				url: `https://www.udemy.com${course.url}`,
				platform: "Udemy",
				rating: course.rating?.toString(),
				instructor: course.visible_instructors?.[0]?.display_name,
				price: course.price,
				description: course.headline,
			}));

			return courses;
		},
		{
			maxAttempts: 3,
			delayMs: 1000,
			backoffFactor: 2,
			shouldRetry: (error) => {
				// 根据错误类型决定是否重试
				if (error.message.includes("Invalid response")) {
					return false; // 无效响应不重试
				}
				// 对于超时、网络错误和速率限制进行重试
				return (
					error.message.includes("timeout") ||
					error.message.includes("network") ||
					error.message.includes("rate limit") ||
					(error as any).response?.status === 429
				);
			},
		},
	);

	courseCache.set(cacheKey, results);
	return results;
}

export async function POST(request: Request) {
	try {
		const { query, platforms = ["coursera", "udemy"] } = await request.json();

		if (!query) {
			return NextResponse.json(
				{ error: "Query parameter is required" },
				{ status: 400 },
			);
		}

		const searchPromises = [];

		if (platforms.includes("coursera")) {
			searchPromises.push(
				searchCoursera(query).catch((error) => {
					console.error("[Coursera Search] Error:", error);
					return [];
				}),
			);
		}

		if (platforms.includes("udemy")) {
			searchPromises.push(
				searchUdemy(query).catch((error) => {
					console.error("[Udemy Search] Error:", error);
					return [];
				}),
			);
		}

		const results = await Promise.all(searchPromises);
		const flattenedResults = results.flat().filter(Boolean);

		if (flattenedResults.length === 0) {
			return NextResponse.json(
				{
					results: [],
					message: "No courses found or all platform searches failed",
				},
				{ status: 404 },
			);
		}

		return NextResponse.json({
			results: flattenedResults,
			platforms: platforms.filter((p: any) =>
				results.some((r) => r[0]?.platform.toLowerCase() === p),
			),
		});
	} catch (error) {
		console.error("[Course Search API] Error:", error);
		return NextResponse.json(
			{ error: (error as Error).message },
			{ status: 500 },
		);
	}
}

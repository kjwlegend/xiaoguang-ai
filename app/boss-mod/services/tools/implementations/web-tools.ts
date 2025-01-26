import { type Tool } from "../types";
import axios from "axios";
import * as cheerio from "cheerio";
import { htmlToText } from "html-to-text";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { bochaSearchTool } from "./bocha-search";
import { bochaWebSearchTool } from "./bocha-web-search";

// 检测是否包含中文字符
function containsChinese(str: string): boolean {
	return /[\u4e00-\u9fa5]/.test(str);
}

// 添加一个辅助函数来获取网页内容
async function fetchPageContent(
	url: string,
	maxLength = 8000,
): Promise<string> {
	try {
		const response = await fetch(url, {
			headers: {
				"User-Agent": "Mozilla/5.0 (compatible; BossBot/1.0;)",
			},
		});
		const text = await response.text();
		const cleanText = htmlToText(text, {
			wordwrap: false,
			selectors: [
				{ selector: "a", options: { ignoreHref: true } },
				{ selector: "img", format: "skip" },
			],
		});

		// 使用 TextSplitter 提取最重要的内容
		const splitter = new RecursiveCharacterTextSplitter({
			chunkSize: maxLength,
			chunkOverlap: 200,
		});
		const chunks = await splitter.splitText(cleanText);
		return chunks[0]; // 返回第一个chunk（通常是最重要的内容）
	} catch (error) {
		console.error(`[FetchPage] Error fetching ${url}:`, error);
		return "";
	}
}

interface SearchResult {
	title: string;
	url: string;
	snippet: string;
	content?: string;
}

// Google 搜索工具
export const googleSearchTool: Tool = {
	id: "web_search",
	name: "Web Search",
	description: "Search the web using Google Custom Search API",
	category: "web_search",
	parameters: {
		type: "object",
		properties: {
			query: {
				type: "string",
				description: "Search query string",
			},
			maxResults: {
				type: "number",
				description: "Maximum number of results to return (default: 5)",
			},
		},
		required: ["query"],
	},
	validate: (params) => {
		return (
			typeof params.query === "string" &&
			(!params.maxResults || typeof params.maxResults === "number")
		);
	},
	execute: async (params) => {
		try {
			// 如果查询包含中文，优先使用 Bocha 搜索
			if (containsChinese(params.query)) {
				try {
					const bochaResult = await bochaSearchTool.execute(params);
					return bochaResult;
				} catch (error) {
					console.error("[BochaSearch] Fallback to Google:", error);
					// 如果 Bocha 搜索失败，回退到 Google 搜索
				}
			}

			const response = await fetch("/api/tools/google-search", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(params),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || "Failed to perform search");
			}

			// 获取前3个结果的详细内容
			const enrichedResults: SearchResult[] = [];
			const maxResultsToFetch = Math.min(3, data.results.length);

			for (let i = 0; i < maxResultsToFetch; i++) {
				const result = data.results[i];
				const content = await fetchPageContent(result.url);
				enrichedResults.push({
					...result,
					content: content || result.snippet,
				});
			}

			return {
				...data,
				results: enrichedResults,
			};
		} catch (error) {
			console.error("[GoogleSearch] Error:", error);
			throw error;
		}
	},
};

// Web 浏览器工具
export const webBrowserTool: Tool = {
	id: "web_browser",
	name: "Web Browser",
	description: "Fetch and analyze webpage content",
	category: "web_search",
	parameters: {
		type: "object",
		properties: {
			url: {
				type: "string",
				description: "Valid URL including protocol",
			},
			task: {
				type: "string",
				description: "Specific information to find (optional)",
			},
		},
		required: ["url"],
	},
	validate: (params) => {
		try {
			new URL(params.url);
			return true;
		} catch {
			return false;
		}
	},
	execute: async (params) => {
		try {
			const response = await axios.get(params.url);
			const $ = cheerio.load(response.data);

			// 清理文本
			$("script, style, nav, footer, header").remove();
			const text = $("body").text().replace(/\s+/g, " ").trim();

			// 分割文本
			const splitter = new RecursiveCharacterTextSplitter({
				chunkSize: 2000,
				chunkOverlap: 200,
			});
			const docs = await splitter.createDocuments([text]);

			return {
				title: $("title").text() || params.url,
				url: params.url,
				content: docs.map((doc) => doc.pageContent).join("\n"),
			};
		} catch (error) {
			console.error("[WebBrowser] Error:", error);
			throw error;
		}
	},
};

// HTTP GET 工具
export const httpGetTool: Tool = {
	id: "http_get",
	name: "HTTP GET",
	description: "Make HTTP GET requests to fetch web content",
	category: "web_search",
	parameters: {
		type: "object",
		properties: {
			url: {
				type: "string",
				description: "Target URL for GET request",
			},
			headers: {
				type: "object",
				description: "Optional request headers",
			},
			timeout: {
				type: "number",
				description: "Request timeout in milliseconds",
			},
		},
		required: ["url"],
	},
	validate: (params) => {
		try {
			new URL(params.url);
			return true;
		} catch {
			return false;
		}
	},
	execute: async (params) => {
		try {
			const controller = new AbortController();
			const timeout = params.timeout || 10000;
			const id = setTimeout(() => controller.abort(), timeout);

			const response = await fetch(params.url, {
				headers: params.headers || {},
				signal: controller.signal,
			});
			clearTimeout(id);

			const text = await response.text();
			const cleanText = htmlToText(text);

			return {
				status: response.status,
				statusText: response.statusText,
				content: cleanText,
				headers: Object.fromEntries(response.headers),
			};
		} catch (error) {
			console.error("[HttpGet] Error:", error);
			throw error;
		}
	},
};

// 课程搜索工具
export const courseSearchTool: Tool = {
	id: "course_search",
	name: "Course Search",
	description: "Search for online courses on Coursera and Udemy",
	category: "web_search",
	parameters: {
		type: "object",
		properties: {
			query: {
				type: "string",
				description: "Search query for courses",
			},
			platforms: {
				type: "array",
				items: {
					type: "string",
					enum: ["coursera", "udemy"],
				},
				description: "Platforms to search (default: all)",
			},
		},
		required: ["query"],
	},
	validate: (params) => {
		return (
			typeof params.query === "string" &&
			(!params.platforms || Array.isArray(params.platforms))
		);
	},
	execute: async (params) => {
		try {
			const response = await fetch("/api/tools/course-search", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(params),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || "Failed to search courses");
			}

			return data;
		} catch (error) {
			console.error("[CourseSearch] Error:", error);
			throw error;
		}
	},
};

// GitHub 搜索工具
export const githubSearchTool: Tool = {
	id: "github_search",
	name: "GitHub Search",
	description: "Search for repositories or get trending projects on GitHub",
	category: "web_search",
	parameters: {
		type: "object",
		properties: {
			query: {
				type: "string",
				description: "Search query (optional for trending)",
			},
			type: {
				type: "string",
				enum: ["search", "trending"],
				description: "Search type (default: search)",
			},
		},
		required: [],
	},
	validate: (params) => {
		return (
			(!params.query || typeof params.query === "string") &&
			(!params.type || ["search", "trending"].includes(params.type))
		);
	},
	execute: async (params) => {
		try {
			const response = await fetch("/api/tools/github-search", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(params),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || "Failed to search GitHub");
			}

			return data;
		} catch (error) {
			console.error("[GitHubSearch] Error:", error);
			throw error;
		}
	},
};

export const webTools = [
	googleSearchTool,
	webBrowserTool,
	httpGetTool,
	courseSearchTool,
	githubSearchTool,
	// bochaSearchTool,
	// bochaWebSearchTool,
];

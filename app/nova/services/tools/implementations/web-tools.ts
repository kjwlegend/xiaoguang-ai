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
				//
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

// Jina Reader 网页解析工具
export const jinaReaderTool: Tool = {
	id: "jina_reader",
	name: "Jina Reader",
	description:
		"使用 Jina Reader API 解析网页内容，转换为干净的、适合 LLM 处理的文本格式",
	category: "web_search",
	parameters: {
		type: "object",
		properties: {
			url: {
				type: "string",
				description: "需要解析的网页 URL",
			},
			removeImages: {
				type: "boolean",
				description: "是否移除所有图片内容 (默认: false)",
			},
			gatherLinks: {
				type: "boolean",
				description: "是否在末尾收集所有链接 (默认: false)",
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
			// 构建 Jina Reader URL
			const readerUrl = `https://r.jina.ai/${params.url}`;

			// 构建请求头
			const headers: Record<string, string> = {
				"Content-Type": "application/json",
				Authorization: `Bearer ${process.env.JINA_API_KEY || ""}`, // 使用 Bearer token 认证
			};

			// 添加可选参数
			if (params.removeImages || params.gatherLinks) {
				headers["X-Reader-Options"] = JSON.stringify({
					removeAllImages: params.removeImages,
					gatherAllLinksAtTheEnd: params.gatherLinks,
				});
			}

			const response = await fetch(readerUrl, {
				headers,
				next: { revalidate: 300 }, // 5分钟缓存
			});

			if (!response.ok) {
				throw new Error(`Jina Reader API 返回错误: ${response.status}`);
			}

			const content = await response.text();

			return {
				url: params.url,
				content,
				status: response.status,
			};
		} catch (error) {
			console.error("[JinaReader] Error:", error);
			throw error;
		}
	},
};

export const webTools = [
	googleSearchTool,
	webBrowserTool,
	// httpGetTool,
	courseSearchTool,
	githubSearchTool,
	// bochaSearchTool,
	// bochaWebSearchTool,
	jinaReaderTool,
];

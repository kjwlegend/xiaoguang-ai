import { type Tool } from "../types";

interface WebSearchParams {
	query: string;
	freshness?: "oneDay" | "oneWeek" | "oneMonth" | "oneYear" | "noLimit";
	summary?: boolean;
	count?: number;
	category?: "officalNews" | "finance" | "law" | "medical" | "tax";
	page?: number;
}

export const bochaWebSearchTool: Tool = {
	id: "bocha_web_search",
	name: "Bocha Web Search",
	description:
		"Search web pages, images, and videos with high accuracy and complete summaries",
	category: "web_search",
	parameters: {
		type: "object",
		properties: {
			query: {
				type: "string",
				description: "Search query string",
			},
			freshness: {
				type: "string",
				enum: ["oneDay", "oneWeek", "oneMonth", "oneYear", "noLimit"],
				description: "Time range filter for search results",
			},
			summary: {
				type: "boolean",
				description:
					"Whether to include detailed text summaries (default: true)",
			},
			count: {
				type: "number",
				description: "Number of results to return (1-10)",
			},
			category: {
				type: "string",
				enum: ["officalNews", "finance", "law", "medical", "tax"],
				description: "Industry category filter",
			},
			page: {
				type: "number",
				description: "Page number (default: 1)",
			},
		},
		required: ["query"],
	},
	validate: (params: WebSearchParams) => {
		return (
			typeof params.query === "string" &&
			(!params.freshness ||
				["oneDay", "oneWeek", "oneMonth", "oneYear", "noLimit"].includes(
					params.freshness,
				)) &&
			(!params.summary || typeof params.summary === "boolean") &&
			(!params.count ||
				(typeof params.count === "number" &&
					params.count >= 1 &&
					params.count <= 10)) &&
			(!params.category ||
				["officalNews", "finance", "law", "medical", "tax"].includes(
					params.category,
				)) &&
			(!params.page || (typeof params.page === "number" && params.page >= 1))
		);
	},
	execute: async (params: WebSearchParams) => {
		try {
			const response = await fetch("/api/tools/bocha-web-search", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					query: params.query,
					freshness: params.freshness || "noLimit",
					summary: params.summary || false,
					count: params.count || 10,
					category: params.category,
					page: params.page || 1,
				}),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || "Failed to perform web search");
			}

			return data;
		} catch (error) {
			console.error("[BochaWebSearch] Error:", error);
			throw error;
		}
	},
};

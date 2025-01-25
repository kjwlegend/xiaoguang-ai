import { type Tool } from "../types";

interface BochaSearchParams {
	query: string;
	freshness?: "oneDay" | "oneWeek" | "oneMonth" | "oneYear" | "noLimit";
	answer?: boolean;
	stream?: boolean;
}

export const bochaSearchTool: Tool = {
	id: "bocha_search",
	name: "Bocha AI Search",
	description:
		"Search and get AI-powered answers with web pages, images, and modal cards",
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
			answer: {
				type: "boolean",
				description: "Whether to include AI-generated answer (default: true)",
			},
			stream: {
				type: "boolean",
				description: "Whether to use streaming response (default: false)",
			},
		},
		required: ["query"],
	},
	validate: (params: BochaSearchParams) => {
		return (
			typeof params.query === "string" &&
			(!params.freshness ||
				["oneDay", "oneWeek", "oneMonth", "oneYear", "noLimit"].includes(
					params.freshness,
				)) &&
			(!params.answer || typeof params.answer === "boolean") &&
			(!params.stream || typeof params.stream === "boolean")
		);
	},
	execute: async (params: BochaSearchParams) => {
		try {
			const response = await fetch("/api/tools/bocha-search", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					query: params.query,
					freshness: params.freshness || "noLimit",
					answer: params.answer ?? true,
					stream: params.stream || false,
				}),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || "Failed to perform Bocha search");
			}

			return data;
		} catch (error) {
			console.error("[BochaSearch] Error:", error);
			throw error;
		}
	},
};

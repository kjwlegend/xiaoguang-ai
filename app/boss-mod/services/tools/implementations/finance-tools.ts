import { type Tool } from "../types";

// 股票市场工具
export const stockMarketTool: Tool = {
	id: "stock_market",
	name: "Stock Market",
	description: "Get stock market data and information",
	category: "finance",
	parameters: {
		type: "object",
		properties: {
			symbol: {
				type: "string",
				description: "Stock symbol (e.g., AAPL, MSFT)",
			},
			type: {
				type: "string",
				enum: ["quote", "news", "fundamentals"],
				description: "Type of data to retrieve",
			},
		},
		required: ["symbol"],
	},
	validate: (params) => {
		return (
			typeof params.symbol === "string" &&
			(!params.type || ["quote", "news", "fundamentals"].includes(params.type))
		);
	},
	execute: async (params) => {
		try {
			const response = await fetch("/api/tools/stock-market", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(params),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || "Failed to fetch stock data");
			}

			return data;
		} catch (error) {
			console.error("[StockMarket] Error:", error);
			throw error;
		}
	},
};

// 市场新闻工具
export const marketNewsTool: Tool = {
	id: "market_news",
	name: "Market News",
	description: "Get financial market news and analysis",
	category: "finance",
	parameters: {
		type: "object",
		properties: {
			category: {
				type: "string",
				enum: ["general", "forex", "crypto", "merger"],
				description: "News category",
			},
			tickers: {
				type: "array",
				items: {
					type: "string",
				},
				description: "Specific stock symbols to get news for",
			},
		},
		required: [],
	},
	validate: (params) => {
		return (
			(!params.category ||
				["general", "forex", "crypto", "merger"].includes(params.category)) &&
			(!params.tickers || Array.isArray(params.tickers))
		);
	},
	execute: async (params) => {
		try {
			const response = await fetch("/api/tools/market-news", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(params),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || "Failed to fetch market news");
			}

			return data;
		} catch (error) {
			console.error("[MarketNews] Error:", error);
			throw error;
		}
	},
};

export const financeTools = [stockMarketTool, marketNewsTool];

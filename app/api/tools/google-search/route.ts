import { NextResponse } from "next/server";

export async function POST(request: Request) {
	try {
		const { query, maxResults = 5 } = await request.json();

		if (!query) {
			return NextResponse.json(
				{ error: "Query parameter is required" },
				{ status: 400 },
			);
		}

		const url = new URL("https://proxy.xiaoguang.fun/customsearch/v1");
		url.searchParams.append("key", process.env.GOOGLE_SEARCH_API_KEY || "");
		url.searchParams.append("cx", process.env.GOOGLE_CSE_ID || "");
		url.searchParams.append("q", query);
		url.searchParams.append("num", String(Math.min(maxResults, 10)));

		const response = await fetch(url.toString());
		const data = await response.json();

		if (!response.ok) {
			throw new Error(
				`Google Search API error: ${data.error?.message || "Unknown error"}`,
			);
		}

		return NextResponse.json({
			results:
				data.items?.map((item: any) => ({
					title: item.title,
					url: item.link,
					snippet: item.snippet,
				})) || [],
		});
	} catch (error) {
		console.error("[GoogleSearch API] Error:", error);
		return NextResponse.json(
			{ error: (error as Error).message },
			{ status: 500 },
		);
	}
}

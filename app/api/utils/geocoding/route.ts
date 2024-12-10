import { NextResponse } from "next/server";

export const runtime = "edge";

// 可以添加优先地区来优化性能
export const preferredRegion = [
	"arn1", // 斯德哥尔摩
	"hnd1", // 东京
	"iad1", // 弗吉尼亚
	"sfo1", // 旧金山
];

export async function GET(request: Request) {
	const { searchParams } = new URL(request.url);
	const query = searchParams.get("query");

	if (!query) {
		return NextResponse.json(
			{ error: "Query parameter is required" },
			{ status: 400 },
		);
	}

	const MAPTILER_KEY = process.env.MAPTILER_KEY;
	if (!MAPTILER_KEY) {
		return NextResponse.json(
			{ error: "MapTiler API key not configured" },
			{ status: 500 },
		);
	}

	try {
		const response = await fetch(
			`https://api.maptiler.com/geocoding/${encodeURIComponent(query)}.json?key=${MAPTILER_KEY}`,
		);
		const data = await response.json();
		return NextResponse.json(data);
	} catch (error) {
		return NextResponse.json(
			{ error: "Failed to fetch location data" },
			{ status: 500 },
		);
	}
}

import { OpenAIService } from "@/app/services/llm/service";
import { getServerSideConfig } from "@/app/config/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
	try {
		const config = getServerSideConfig();

		const llmService = new OpenAIService(
			process.env.OPENAI_API_KEY || "",
			config.baseUrl + "/v1" || "",
		);

		const { messages, config: llmConfig } = await request.json();
		const response = await llmService.chat(messages, llmConfig);

		return NextResponse.json(response);
	} catch (error) {
		return NextResponse.json(
			{ error: "Failed to process request", message: error },
			{ status: 500 },
		);
	}
}

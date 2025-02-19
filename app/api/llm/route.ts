import { NextRequest } from "next/server";
import { LLMService } from "@/app/services/llm/service";
import { LLMResponse } from "@/app/services/llm/types";

const llmService = new LLMService(
	process.env.BASE_URL!,
	process.env.OPENAI_API_KEY!,
);

export async function POST(req: NextRequest) {
	try {
		const { messages, config } = await req.json();

		if (config?.stream) {
			const stream = llmService.stream(messages, config);
			return new Response(await streamToResponse(stream), {
				headers: {
					"Content-Type": "text/event-stream",
					"Cache-Control": "no-cache",
					Connection: "keep-alive",
				},
			});
		}

		const response = await llmService.chat(messages, config);
		if (!response) {
			throw new Error("Empty response from LLM service");
		}

		return Response.json(response);
	} catch (error) {
		console.error("[LLM Error]", error);
		return Response.json(
			{ error: "Failed to process LLM request" },
			{ status: 500 },
		);
	}
}

async function streamToResponse(
	stream: AsyncIterableIterator<LLMResponse>,
): Promise<ReadableStream> {
	return new ReadableStream({
		async start(controller) {
			try {
				for await (const chunk of stream) {
					const data = `data: ${JSON.stringify(chunk)}\n\n`;
					controller.enqueue(new TextEncoder().encode(data));
				}
				controller.enqueue(new TextEncoder().encode("data: [DONE]\n\n"));
				controller.close();
			} catch (error) {
				controller.error(error);
			}
		},
	});
}

import { OpenAIService } from "@/app/services/llm/service";
import { getServerSideConfig } from "@/app/config/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
	const config = getServerSideConfig();
	const llmService = new OpenAIService(
		process.env.OPENAI_API_KEY || "",
		config.baseUrl + "/v1" || "",
	);

	try {
		const { messages, config: llmConfig } = await request.json();

		// 创建一个 TransformStream 来处理流式响应
		const stream = new TransformStream();
		const writer = stream.writable.getWriter();
		const encoder = new TextEncoder();

		// 启动流式处理
		(async () => {
			try {
				for await (const chunk of llmService.stream(messages, llmConfig)) {
					// 将每个响应块转换为 SSE 格式
					const data = `data: ${JSON.stringify(chunk)}\n\n`;
					await writer.write(encoder.encode(data));
				}
				// 发送结束信号
				await writer.write(encoder.encode("data: [DONE]\n\n"));
			} catch (error) {
				console.error("Stream error:", error);
			} finally {
				await writer.close();
			}
		})();

		// 返回流式响应
		return new Response(stream.readable, {
			headers: {
				"Content-Type": "text/event-stream",
				"Cache-Control": "no-cache",
				Connection: "keep-alive",
			},
		});
	} catch (error) {
		return NextResponse.json(
			{ error: "Failed to initialize stream", message: error },
			{ status: 500 },
		);
	}
}

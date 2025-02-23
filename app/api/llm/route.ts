import { NextRequest } from "next/server";
import { LLMService } from "@/app/services/llm/service";
import { LLMResponse } from "@/app/services/llm/types";
import { cryptoUtils } from "@/app/utils/crypto";
import { auth } from "../auth";
const llmService = new LLMService(
	process.env.BASE_URL!,
	process.env.OPENAI_API_KEY!,
);

export async function POST(req: NextRequest) {
	try {
		// 1. 解析请求体
		const body = await req.json();

		const authResult = await auth(req);
		if (authResult.error) {
			return Response.json(authResult, { status: authResult.status });
		}

		// 2. 提取消息和配置
		let messages, config;

		if ("encrypted" in body) {
			// 处理加密数据
			try {
				const decrypted = cryptoUtils.decrypt(body.encrypted) as {
					messages: any[];
					config: any;
				};
				messages = decrypted.messages;
				config = decrypted.config;
				console.log("[LLM] Decrypted data successfully");
			} catch (e) {
				console.error("[LLM] Decryption failed:", e);
				return Response.json(
					{ error: "Failed to decrypt request data" },
					{ status: 400 },
				);
			}
		} else if ("messages" in body && "config" in body) {
			// 处理非加密数据
			messages = body.messages;
			config = body.config;
		} else {
			// 无效的请求格式
			console.error("[LLM] Invalid request format");
			return Response.json(
				{
					error:
						"Invalid request format. Expected 'encrypted' or 'messages' and 'config'",
				},
				{ status: 400 },
			);
		}

		// 3. 验证数据
		if (!Array.isArray(messages)) {
			return Response.json(
				{ error: "Messages must be an array" },
				{ status: 400 },
			);
		}

		console.log("[LLM] Processing request:", {
			messageCount: messages.length,
			streamEnabled: config?.stream,
		});

		// 4. 处理流式请求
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

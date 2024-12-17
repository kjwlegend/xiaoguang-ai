import { OpenAI } from "openai";
import { NextResponse } from "next/server";

const openai = new OpenAI({
	apiKey: process.env.OPENAI_API_KEY,
	baseURL: process.env.BASE_URL + "/v1",
});

async function retryWithBackoff<T>(
	operation: () => Promise<T>,
	maxRetries = 3,
	initialDelay = 1000,
): Promise<T> {
	let lastError: Error;
	let delay = initialDelay;

	for (let i = 0; i < maxRetries; i++) {
		try {
			return await operation();
		} catch (error) {
			lastError = error as Error;
			console.error(`Attempt ${i + 1} failed:`, error);
			if (i === maxRetries - 1) break;

			await new Promise((resolve) => setTimeout(resolve, delay));
			delay *= 2; // 指数退避
		}
	}

	throw lastError!;
}

export async function POST(request: Request) {
	try {
		const { texts, isBatch = false } = await request.json();

		if (!texts) {
			return NextResponse.json({ error: "No text provided" }, { status: 400 });
		}

		// 确保输入始终是数组
		const inputTexts = Array.isArray(texts) ? texts : [texts];

		// 添加日志以跟踪请求
		console.log("[Embedding API] Request:", {
			isBatch,
			inputLength: inputTexts.length,
			sampleText: inputTexts[0]?.slice(0, 50),
		});

		try {
			const response = await retryWithBackoff(async () => {
				const result = await openai.embeddings.create({
					model: "text-embedding-3-small",
					input: inputTexts,
				});

				// 添加详细的响应日志
				console.log("[Embedding API] Raw response:", JSON.stringify(result));

				return result;
			});

			// 验证响应格式
			if (!response || !response.data) {
				throw new Error("Invalid response format from OpenAI");
			}

			// 提取嵌入向量
			const embeddings = response.data.map((item: any) => {
				if (!item || !item.embedding) {
					throw new Error("Missing embedding in response item");
				}
				return item.embedding;
			});

			if (embeddings.length === 0) {
				throw new Error("No embeddings received");
			}

			// 添加成功日志
			console.log("[Embedding API] Successfully processed embeddings:", {
				count: embeddings.length,
				firstEmbeddingLength: embeddings[0].length,
			});

			// 根据请求类型返回适当的响应
			return NextResponse.json({
				embeddings: isBatch ? embeddings : embeddings[0],
			});
		} catch (error) {
			// 记录详细的错误信息
			console.error("[Embedding API] Processing error:", {
				error,
				errorMessage: error instanceof Error ? error.message : "Unknown error",
				errorStack: error instanceof Error ? error.stack : undefined,
			});

			throw error; // 重新抛出以便外层catch处理
		}
	} catch (error) {
		console.error("[Embedding API Error]:", error);

		// 提供更详细的错误信息
		const errorMessage =
			error instanceof Error ? error.message : "Unknown error";
		return NextResponse.json(
			{
				error: "Failed to generate embeddings",
				details: errorMessage,
			},
			{ status: 500 },
		);
	}
}

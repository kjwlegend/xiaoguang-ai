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
			delay *= 2;
		}
	}

	throw lastError!;
}

export async function POST(request: Request) {
	try {
		const { text, texts, isBatch = false } = await request.json();

		// 验证输入
		if (!text && !texts) {
			return NextResponse.json(
				{ error: "No text or texts provided" },
				{ status: 400 },
			);
		}

		// 确保输入始终是数组
		const inputTexts = isBatch ? texts : text ? [text] : [];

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
			if (isBatch) {
				return NextResponse.json({ embeddings });
			} else {
				return NextResponse.json({ embedding: embeddings[0] });
			}
		} catch (error) {
			console.error("[Embedding API] Processing error:", {
				error,
				errorMessage: error instanceof Error ? error.message : "Unknown error",
				errorStack: error instanceof Error ? error.stack : undefined,
			});

			throw error;
		}
	} catch (error) {
		console.error("[Embedding API Error]:", error);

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

import {
	type Message,
	type LLMConfig,
	type LLMResponse,
	type LLMService,
} from "./types";

export class ClientLLMService implements LLMService {
	async chat(
		messages: Message[],
		config?: Partial<LLMConfig>,
	): Promise<LLMResponse> {
		const response = await fetch("/api/llm", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({ messages, config }),
		});

		if (!response.ok) {
			throw new Error("Failed to chat with LLM");
		}

		return response.json();
	}

	async *stream(
		messages: Message[],
		config?: Partial<LLMConfig>,
	): AsyncIterableIterator<LLMResponse> {
		// 如果需要流式响应，可以使用 Server-Sent Events 或 WebSocket
		throw new Error("Streaming not implemented in client service");
	}
}

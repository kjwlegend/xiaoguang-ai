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
		const response = await fetch("/api/llm/stream", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({ messages, config }),
		});

		if (!response.ok) {
			throw new Error("Failed to initialize stream with LLM");
		}

		if (!response.body) {
			throw new Error("Response body is null");
		}

		const reader = response.body.getReader();
		const decoder = new TextDecoder();
		let buffer = "";

		try {
			while (true) {
				const { done, value } = await reader.read();
				if (done) break;

				buffer += decoder.decode(value, { stream: true });
				const lines = buffer.split("\n");

				// Process all complete lines except the last one
				buffer = lines.pop() || "";

				for (const line of lines) {
					const trimmedLine = line.trim();
					if (!trimmedLine || trimmedLine === "data: [DONE]") continue;

					if (trimmedLine.startsWith("data: ")) {
						try {
							const json = JSON.parse(trimmedLine.slice(6));
							yield json as LLMResponse;
						} catch (e) {
							console.error("Failed to parse JSON:", trimmedLine);
						}
					}
				}
			}
		} finally {
			reader.releaseLock();
		}
	}
}

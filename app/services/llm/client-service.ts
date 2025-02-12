import {
	type Message,
	type LLMConfig,
	type LLMResponse,
	type LLMService,
} from "./types";
import { fetchEventSource } from "@fortaine/fetch-event-source";

export class ClientLLMService implements LLMService {
	private getHeaders() {
		return {
			"Content-Type": "application/json",
		};
	}

	async chat(
		messages: Message[],
		config?: Partial<LLMConfig>,
	): Promise<LLMResponse> {
		const response = await fetch("/api/llm", {
			method: "POST",
			headers: this.getHeaders(),
			body: JSON.stringify({ messages, config }),
		});

		if (!response.ok) {
			throw new Error("Failed to chat with LLM");
		}

		const data = await response.json();
		return {
			content: data.content || "",
			reasoning_content: data.reasoning_content || "",
			functionCall: data.functionCall,
			usage: data.usage,
		};
	}

	async *stream(
		messages: Message[],
		config?: Partial<LLMConfig>,
	): AsyncIterableIterator<LLMResponse> {
		const response = await fetch("/api/llm", {
			method: "POST",
			headers: {
				...this.getHeaders(),
				Accept: "text/event-stream",
			},
			body: JSON.stringify({ messages, config: { ...config, stream: true } }),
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
				buffer = lines.pop() || ""; // Keep the last incomplete line in buffer

				for (const line of lines) {
					if (!line.trim() || line.startsWith(":")) continue;

					const data = line.replace(/^data: /, "").trim();
					if (data === "[DONE]") return;

					try {
						const parsed = JSON.parse(data);
						yield {
							content: parsed.content || "",
							reasoning_content: parsed.reasoning_content || "",
							functionCall: parsed.functionCall
								? {
										name: parsed.functionCall.name || "",
										arguments: parsed.functionCall.arguments || {},
									}
								: undefined,
						} as LLMResponse;
					} catch (e) {
						console.error("Failed to parse SSE message", e);
					}
				}
			}
		} finally {
			reader.releaseLock();
		}
	}

	async models(): Promise<string[]> {
		const response = await fetch("/api/llm/models", {
			method: "GET",
			headers: this.getHeaders(),
		});

		if (!response.ok) {
			throw new Error("Failed to fetch models");
		}

		return response.json();
	}
}

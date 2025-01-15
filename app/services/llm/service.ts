import OpenAI from "openai";
import {
	type Message,
	type LLMConfig,
	type LLMResponse,
	type LLMService,
} from "./types";

export class OpenAIService implements LLMService {
	private client: OpenAI;
	private defaultConfig: LLMConfig = {
		model: "gpt-4o-mini",
		temperature: 0.5,
	};

	constructor(apiKey: string, baseURL: string, config?: Partial<LLMConfig>) {
		const URL = baseURL ? baseURL : process.env.BASE_URL + "/v1";

		this.client = new OpenAI({
			apiKey: apiKey || process.env.OPENAI_API_KEY,
			baseURL: URL,
			dangerouslyAllowBrowser: true,
		});
		this.defaultConfig = { ...this.defaultConfig, ...config };
	}

	async chat(
		messages: Message[],
		config?: Partial<LLMConfig>,
	): Promise<LLMResponse> {
		const finalConfig = { ...this.defaultConfig, ...config };
		console.log(finalConfig.functions);

		const response = await this.client.chat.completions.create({
			model: finalConfig.model,
			messages: messages as any,
			temperature: finalConfig.temperature,
			max_tokens: finalConfig.maxTokens,
			tools: finalConfig.functions
				? finalConfig.functions.map((fn) => ({
						type: "function" as const,
						function: fn,
					}))
				: undefined,
		});
		console.log(response);

		const message = response.choices[0].message;
		const toolCall = message.tool_calls?.[0];

		return {
			content: message.content || "",
			functionCall: toolCall?.function
				? {
						name: toolCall.function.name,
						arguments: JSON.parse(toolCall.function.arguments),
					}
				: undefined,
			usage: response.usage
				? {
						promptTokens: response.usage.prompt_tokens,
						completionTokens: response.usage.completion_tokens,
						totalTokens: response.usage.total_tokens,
					}
				: undefined,
		};
	}

	async *stream(
		messages: Message[],
		config?: Partial<LLMConfig>,
	): AsyncIterableIterator<LLMResponse> {
		const finalConfig = { ...this.defaultConfig, ...config };

		const stream = await this.client.chat.completions.create({
			model: finalConfig.model,
			messages: messages as any,
			temperature: finalConfig.temperature,
			max_tokens: finalConfig.maxTokens,
			tools: finalConfig.functions
				? finalConfig.functions.map((fn) => ({
						type: "function" as const,
						function: fn,
					}))
				: undefined,
			stream: true,
		});

		for await (const chunk of stream) {
			const content = chunk.choices[0]?.delta?.content || "";
			const toolCall = chunk.choices[0]?.delta?.tool_calls?.[0];

			yield {
				content,
				functionCall: toolCall?.function
					? {
							name: toolCall.function.name || "",
							arguments: toolCall.function.arguments
								? JSON.parse(toolCall.function.arguments)
								: {},
						}
					: undefined,
			};
		}
	}
}

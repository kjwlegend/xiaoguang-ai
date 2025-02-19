import OpenAI from "openai";
import { type Message, type LLMConfig, type LLMResponse } from "./types";
import { type ChatCompletionMessageParam } from "openai/resources";

export class LLMService {
	private client: OpenAI;
	private defaultConfig: Partial<LLMConfig>;

	constructor(
		baseURL: string,
		apiKey: string,
		defaultConfig: Partial<LLMConfig> = {},
	) {
		this.client = new OpenAI({
			apiKey,
			baseURL: baseURL + "/v1",
			dangerouslyAllowBrowser: true,
		});
		this.defaultConfig = defaultConfig;
	}

	async chat(
		messages: Message[],
		config?: Partial<LLMConfig>,
	): Promise<LLMResponse> {
		const finalConfig = { ...this.defaultConfig, ...config };

		const response = await this.client.chat.completions.create({
			model: finalConfig.model as string,
			messages: messages as ChatCompletionMessageParam[],
			temperature: finalConfig.temperature,
			max_tokens: finalConfig.maxTokens,
			tools: finalConfig.functions?.map((fn) => ({
				type: "function" as const,
				function: fn,
			})),
			tool_choice:
				finalConfig.functionCall === "auto"
					? "auto"
					: finalConfig.functionCall === "none"
						? "none"
						: finalConfig.functionCall
							? {
									type: "function",
									function: { name: finalConfig.functionCall.name },
								}
							: undefined,
			stream: false,
		});

		const functionCall =
			response.choices[0]?.message?.tool_calls?.[0]?.function;

		return {
			content: response.choices[0]?.message?.content || "",
			reasoning_content:
				(response.choices[0]?.message as any)?.reasoning_content || "",
			functionCall: functionCall
				? {
						name: functionCall.name,
						arguments: JSON.parse(functionCall.arguments),
					}
				: undefined,
			usage: response.usage && {
				promptTokens: response.usage.prompt_tokens,
				completionTokens: response.usage.completion_tokens,
				totalTokens: response.usage.total_tokens,
			},
		};
	}

	async *stream(
		messages: Message[],
		config?: Partial<LLMConfig>,
	): AsyncIterableIterator<LLMResponse> {
		const finalConfig = { ...this.defaultConfig, ...config };

		const stream = await this.client.chat.completions.create({
			model: finalConfig.model as string,
			messages: messages as ChatCompletionMessageParam[],
			temperature: finalConfig.temperature,
			max_tokens: finalConfig.maxTokens,
			tools: finalConfig.functions?.map((fn) => ({
				type: "function" as const,
				function: fn,
			})),
			tool_choice:
				finalConfig.functionCall === "auto"
					? "auto"
					: finalConfig.functionCall === "none"
						? "none"
						: finalConfig.functionCall
							? {
									type: "function",
									function: { name: finalConfig.functionCall.name },
								}
							: undefined,
			stream: true,
		});

		for await (const chunk of stream) {
			const content = chunk.choices[0]?.delta?.content || "";
			const reasoning_content =
				(chunk.choices[0]?.delta as any)?.reasoning_content || "";
			const toolCall = chunk.choices[0]?.delta?.tool_calls?.[0];

			yield {
				content,
				reasoning_content,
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

	async models(): Promise<string[]> {
		const response = await this.client.models.list();
		return response.data
			.filter((model) => model.id.startsWith("gpt-"))
			.map((model) => model.id);
	}
}

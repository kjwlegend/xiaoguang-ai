import {
	ChatCompletionMessageParam,
	ChatCompletionMessage,
} from "openai/resources";

// 定义模型类型
export type ModelType =
	| "gpt-4o"
	| "gpt-4o-mini"
	| "doubao-pro-32k"
	| "deepseek-chat"
	| "deepseek-reasoner"
	| "gemini-2.0-flash-exp" // 添加 Gemini 模型
	| "gemini-2.0-flash-thinking-exp"
	| "gemini-2.0-pro-exp"
	| "qwen-2.5-vl"; // 添加 阿里 模型

export interface Message {
	role: ChatCompletionMessageParam["role"];
	content: string;
	name?: string;
	function_call?: {
		name: string;
		arguments: string;
	};
}

export interface FunctionDefinition {
	name: string;
	description: string;
	parameters: {
		type: "object";
		properties: Record<
			string,
			{
				type: string;
				description: string;
				enum?: string[];
				required?: boolean;
			}
		>;
		required?: string[];
	};
}

export interface LLMConfig {
	model: ModelType;
	temperature?: number;
	maxTokens?: number;
	functions?: FunctionDefinition[];
	functionCall?: "auto" | "none" | { name: string };
}

export interface LLMResponse {
	content: string;
	reasoning_content?: string;
	functionCall?: {
		name: string;
		arguments: Record<string, any>;
	};
	usage?: {
		promptTokens: number;
		completionTokens: number;
		totalTokens: number;
	};
}

export interface LLMService {
	chat(messages: Message[], config?: Partial<LLMConfig>): Promise<LLMResponse>;
	stream(
		messages: Message[],
		config?: Partial<LLMConfig>,
	): AsyncIterableIterator<LLMResponse>;
}

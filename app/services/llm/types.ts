export type ModelType =
	| "gpt-4o"
	| "gpt-4o-mini"
	| "claude-2"
	| "claude-instant"
	| "deepseek-chat"
	| "deepseek-reasoner"
	| "doubao-32k-pro";

export interface Message {
	role: "system" | "user" | "assistant" | "function";
	content: string;
	name?: string;
	functionCall?: {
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

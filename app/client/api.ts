import { getClientConfig } from "../config/client";
import {
	ACCESS_CODE_PREFIX,
	Azure,
	ModelProvider,
	ServiceProvider,
} from "../constant";
import { DEFAULT_CONFIG, ModelType, useAccessStore } from "../store";

import { useChatStore } from "@/app/store/chat/index";
import { ChatMessage } from "@/app/types/";

import { ChatGPTApi } from "./platforms/openai";
import { GeminiProApi } from "./platforms/google";
import { ClaudeApi } from "./platforms/anthropic";

import { FileApi, FileInfo } from "./platforms/utils";
import {
	CodeBlock,
	DocumentMeta,
	Reference,
} from "../api/langchain/tool/agent/agentapi";

export const ROLES = ["system", "user", "assistant"] as const;
export type MessageRole = (typeof ROLES)[number];

export const Models = ["gpt-4o-mini", "gpt-4"] as const;
export type ChatModel = ModelType;

export interface MultimodalContent {
	type: "text" | "image_url";
	text?: string;
	image_url?: {
		url: string;
	};
}

export interface RequestMessage {
	role: MessageRole;
	content: string | MultimodalContent[];

	fileInfos?: FileInfo[];
}

export interface LLMConfig {
	model: string;
	temperature?: number;
	top_p?: number;
	stream?: boolean;
	presence_penalty?: number;
	frequency_penalty?: number;
}

export interface LLMAgentConfig {
	maxIterations: number;
	returnIntermediateSteps: boolean;
	useTools?: (string | undefined)[];
}

export interface SpeechOptions {
	model: string;
	input: string;
	voice: string;
	response_format?: string;
	speed?: number;
	onController?: (controller: AbortController) => void;
}

export interface TranscriptionOptions {
	model?: "whisper-1";
	file: Blob;
	language?: string;
	prompt?: string;
	response_format?: "json" | "text" | "srt" | "verbose_json" | "vtt";
	temperature?: number;
	onController?: (controller: AbortController) => void;
}

export interface ChatOptions {
	messages: RequestMessage[];
	config: LLMConfig;
	onToolUpdate?: (toolName: string, toolInput: string) => void;
	onUpdate?: (message: string, reasoningContent?: string) => void;
	onFinish: (message: string, reasoningContent?: string) => void;
	onError?: (err: Error) => void;
	onController?: (controller: AbortController) => void;
}

export interface AgentChatOptions {
	chatSessionId?: string;
	messages: RequestMessage[];
	config: LLMConfig;
	agentConfig: LLMAgentConfig;
	onToolUpdate?: (
		toolName: string,
		toolInput: string,
		type?: string,
		references?: Reference[],
		documents?: DocumentMeta[],
		codeBlocks?: CodeBlock[],
	) => void;
	onUpdate?: (message: string, chunk: string) => void;
	onFinish: (message: string) => void;
	onError?: (err: Error) => void;
	onController?: (controller: AbortController) => void;
}

export interface CreateRAGStoreOptions {
	chatSessionId: string;
	fileInfos: FileInfo[];
	userinfo: string;
	onError?: (err: Error) => void;
	onController?: (controller: AbortController) => void;
}

export interface LLMUsage {
	used: number;
	total: number;
}

export interface Model {
	key: string;
	name: string;
	available: boolean;
	displayName?: string;
	proModel?: boolean;
	[key: string]: any;
}

export interface LLMModel {
	provider: string;
	models: readonly Model[];
}
export interface LLMModelProvider {
	id: string;
	providerName: string;
	providerType: string;
}

export abstract class LLMApi {
	abstract chat(options: ChatOptions): Promise<void>;
	abstract speech(options: SpeechOptions): Promise<ArrayBuffer>;
	abstract transcription(options: TranscriptionOptions): Promise<string>;
	abstract toolAgentChat(options: AgentChatOptions): Promise<void>;
	abstract createRAGStore(options: CreateRAGStoreOptions): Promise<void>;
	abstract usage(): Promise<LLMUsage>;
	abstract models(): Promise<LLMModel[]>;
}
type ProviderName = "openai" | "azure" | "claude" | "palm";

interface ChatProvider {
	name: ProviderName;
	apiConfig: {
		baseUrl: string;
		apiKey: string;
		summaryModel: Model;
	};
	models: Model[];

	chat: () => void;
	usage: () => void;
}

export abstract class ToolApi {
	abstract call(input: string): Promise<string>;
	abstract name: string;
	abstract description: string;
}

export class ClientApi {
	public llm: LLMApi;
	public file: FileApi;

	constructor(provider: ModelProvider = ModelProvider.GPT) {
		switch (provider) {
			case ModelProvider.GeminiPro:
				this.llm = new GeminiProApi();
				break;
			case ModelProvider.Claude:
				this.llm = new ClaudeApi();
				break;
			default:
				this.llm = new ChatGPTApi();
		}
		this.file = new FileApi();
	}

	config() {}

	prompts() {}

	masks() {}
}

export const api = new ClientApi();

export function getAuthHeaders() {
	const accessStore = useAccessStore.getState();
	const headers: Record<string, string> = {};

	const isAzure = accessStore.provider === ServiceProvider.Azure;
	const authHeader = isAzure ? "api-key" : "Authorization";
	const apiKey = isAzure ? accessStore.azureApiKey : accessStore.openaiApiKey;

	const makeBearer = (s: string) => `${isAzure ? "" : "Bearer "}${s.trim()}`;
	const validString = (x: string) => x && x.length > 0;

	// use user's api key first
	if (validString(apiKey)) {
		headers[authHeader] = makeBearer(apiKey);
	} else if (
		accessStore.enabledAccessControl() &&
		validString(accessStore.accessCode)
	) {
		headers[authHeader] = makeBearer(
			ACCESS_CODE_PREFIX + accessStore.accessCode,
		);
	}

	return headers;
}

export function getHeaders(ignoreHeaders?: boolean) {
	let headers: Record<string, string> = {};

	if (!ignoreHeaders) {
		headers = {
			"Content-Type": "application/json",
			"x-requested-with": "XMLHttpRequest",
			Accept: "application/json",
		};
	}

	const accessStore = useAccessStore.getState();
	const apiKey = accessStore.openaiApiKey;

	if (apiKey && apiKey.length > 0) {
		headers["Authorization"] = `Bearer ${apiKey.trim()}`;
	} else if (accessStore.enabledAccessControl() && accessStore.accessCode) {
		headers["Authorization"] =
			`Bearer ${ACCESS_CODE_PREFIX}${accessStore.accessCode}`;
	}

	return headers;
}

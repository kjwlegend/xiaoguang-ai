export const OWNER = "kjwlegend";
export const REPO = "ChatGPT-Next-Web";
export const REPO_URL = `https://github.com/${OWNER}/${REPO}`;
export const ISSUE_URL = `https://github.com/${OWNER}/${REPO}/issues`;
export const UPDATE_URL = `${REPO_URL}#keep-updated`;
export const RELEASE_URL = `${REPO_URL}/releases`;
export const FETCH_COMMIT_URL = `https://api.github.com/repos/${OWNER}/${REPO}/commits?per_page=1`;
export const FETCH_TAG_URL = `https://api.github.com/repos/${OWNER}/${REPO}/tags?per_page=1`;
export const RUNTIME_CONFIG_DOM = "danger-runtime-config";

export const DEFAULT_CORS_HOST = "https://ab.nextweb.dev";

export const DEFAULT_API_HOST = "https://api.nextchat.dev";
export const OPENAI_BASE_URL = "https://api.openai.com";
export const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/";
export const ANTHROPIC_BASE_URL = "https://api.anthropic.com";

export const LAST_INPUT_IMAGE_KEY = "last-input-image";

export enum Path {
	Home = "/",
	Chat = "/chat",
	Knowledge = "/knowledge",
	Settings = "/settings",
	NewChat = "/new-chat",
	Masks = "/masks",
	Plugins = "/plugins",
	Auth = "/auth",
	Intro = "/intro",
	Updates = "/updates",
	Paintings = "/paintings",
}

export enum ApiPath {
	Cors = "/api/cors",
	OpenAI = "/api/openai",
	GoogleAI = "/api/google",
	Anthropic = "/api/anthropic",
}

export enum SlotID {
	AppBody = "app-body",
	CustomModel = "custom-model",
}

export enum FileName {
	Masks = "masks.json",
	Plugins = "plugins.json",
	Prompts = "prompts.json",
}

export enum StoreKey {
	Chat = "chat-next-web-store",
	Access = "access-control",
	Config = "app-config",
	Mask = "mask-store",
	Plugin = "plugin-store",
	Prompt = "prompt-store",
	Update = "chat-update",
	Sync = "sync",
}
export type MaskCategoryType = {
	key: string;
	value: string;
	scene: string;
	tags: string[];
};

export const MaskCategory: MaskCategoryType[] = [];
export let maskCategories = [];

export const DEFAULT_SIDEBAR_WIDTH = 240;
export const MAX_SIDEBAR_WIDTH = 400;
export const MIN_SIDEBAR_WIDTH = 180;
export const NARROW_SIDEBAR_WIDTH = 60;

export const ACCESS_CODE_PREFIX = "nk-";

export const LAST_INPUT_KEY = "last-input";
export const UNFINISHED_INPUT = (id: string) => "unfinished-input-" + id;

export const STORAGE_KEY = "chatgpt-next-web";

export const REQUEST_TIMEOUT_MS = 60000;

export const EXPORT_MESSAGE_CLASS_NAME = "export-markdown";

export enum ServiceProvider {
	OpenAI = "OpenAI",
	Azure = "Azure",
	Google = "Google",
	Anthropic = "Anthropic",
}
export enum ModelProvider {
	GPT = "GPT",
	GeminiPro = "GeminiPro",
	Claude = "Claude",
}

export const OpenaiPath = {
	ChatPath: "v1/chat/completions",
	SpeechPath: "v1/audio/speech",
	TranscriptionPath: "v1/audio/transcriptions",
	UsagePath: "dashboard/billing/usage",
	SubsPath: "dashboard/billing/subscription",
	ListModelPath: "v1/models",
};

export const Anthropic = {
	ChatPath: "v1/messages",
	ChatPath1: "v1/complete",
	ExampleEndpoint: "https://api.anthropic.com",
	Vision: "2023-06-01",
};

export const Azure = {
	ExampleEndpoint: "https://{resource-url}/openai/deployments",
};

export const Google = {
	ExampleEndpoint: "https://generativelanguage.googleapis.com/",
	ChatPath: (modelName: string) => `v1beta/models/${modelName}:generateContent`,
};

export const SUMMARIZE_MODEL = "gpt-4o-mini";

export const KnowledgeCutOffDate: Record<string, string> = {
	default: "2021-09",
	"gpt-4o": "2023-04",
	"gpt-4-vision-preview": "2023-04",
};

export const DEFAULT_MODELS = [
	{
		provider: "小光Lora模型",
		models: [
			{
				key: "Mini",
				name: "gpt-4o-mini",
				displayName: "小光基础",
				available: true,
				proModel: false,
				supportFunctionCall: true,
				isSupportRAG: true,
				visionModel: true,
			},
			{
				key: "Pro",
				name: "gpt-4o",
				displayName: "小光Pro",
				available: true,
				proModel: true,
				supportFunctionCall: true,
				isSupportRAG: true,
				visionModel: true,
			},
		],
	},
	{
		provider: "Deepseek",
		models: [
			{
				key: "v3",
				name: "deepseek-chat",
				displayName: "Deepseek模型-v3",
				available: true,
				proModel: false,
				supportFunctionCall: true,
				isSupportRAG: true,
				visionModel: false,
			},
			{
				key: "Reasoner",
				name: "deepseek-reasoner",
				displayName: "Deepseek模型-R1 推理",
				available: true,
				proModel: true,
				supportFunctionCall: true,
				isSupportRAG: true,
				visionModel: false,
			},
		],
	},
	{
		provider: "字节豆包大模型",
		models: [
			{
				key: "Pro",
				name: "doubao-pro-32k",
				displayName: "豆包Pro-32k",
				available: true,
				proModel: false,
				supportFunctionCall: true,
				isSupportRAG: true,
				visionModel: false,
			},
		],
	},
	{
		provider: "Gemini",
		models: [
			{
				key: "gemini-2.0-flash-exp",
				name: "gemini-2.0-flash-exp",
				displayName: "gemini-2.0-flash-exp",
				available: true,
				proModel: false,
				supportFunctionCall: true,
				isSupportRAG: true,
				visionModel: false,
			},
			{
				key: "gemini-2.0-flash-thinking-exp",
				name: "gemini-2.0-flash-thinking-exp",
				displayName: "gemini-2.0-flash-thinking-exp",
				available: true,
				proModel: true,
				supportFunctionCall: true,
				isSupportRAG: true,
				visionModel: false,
			},
			{
				key: "gemini-2.0-pro-exp",
				name: "gemini-2.0-pro-exp",
				displayName: "gemini-2.0-pro-exp",
				available: true,
				proModel: true,
				supportFunctionCall: true,
				isSupportRAG: true,
				visionModel: false,
			},
		],
	},
	{
		provider: "阿里",
		models: [
			{
				key: "qwen-2.5-vl",
				name: "qwen-2.5-vl",
				displayName: "Qwen-2.5-vl",
				available: true,
				proModel: false,
				supportFunctionCall: true,
				isSupportRAG: true,
				visionModel: false,
			},
		],
	},
] as const;

export const oss_base = "https://xiaoguangai.oss-cn-shanghai.aliyuncs.com";

// const env = getServerSideConfig().server_url;
// console.log("env", env);
// export const server_url = env;
export const server_url = "https://admin.xiaoguang.fun";

// export const server_url = "http://localhost:8000";

export const version = "4.0.1";

export const CHAT_PAGE_SIZE = 15;
export const MAX_RENDER_MSG_COUNT = 45;

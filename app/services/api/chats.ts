import { api, apiGet, apiPut } from "./api";

import { ChatMessage, MJMessage, MjConfig, Mask } from "@/app/types/index";
import { AppMapping } from "./api";

/**
 * Request
 *
 * ChatSession
 */
export interface CreateChatSessionData {
	user: number;
	agent?: number | string;
	session_topic?: string;

	//以下为可选属性
	id?: number | string;
	active?: boolean;
	custom_agent_data?: { [key: string]: any } | null;
	relative_docs?: { [key: string]: any } | null;
	session_description?: null | string;
	session_id?: string;
	session_summary?: null | string;
	token_counts_total?: number;
	created_at?: Date | string | undefined;
	updated_at?: Date | string | undefined;
	[property: string]: any;
}

export interface CreateChatData {
	user: string | number;
	object_id: string; // session_id
	chat_role: string;
	content: string | ChatMessage[];
	token_counts_total?: number;
	chat_model?: string;
	chat_images?: string[];
	function_calls?: string[];
	content_type: string;
	sender_id?: string | number | undefined;
	sender_name?: string | undefined;
	[property: string]: any;
}

export interface PaginationData {
	page?: number;
	limit?: number;
}
const appnamespace = AppMapping.llm;
export const createChatSession = api(appnamespace, "/user/chatsessions/");
export const getChatSession = apiGet(appnamespace, "/user/chatsessions/");
export const getChatSessionMessages = apiGet(
	appnamespace,
	"/user/chatsessions/:id/chats",
);
export const updateChatSession = apiPut(
	appnamespace,
	"/user/chatsessions/:id/",
);

export const getChat = apiGet(appnamespace, "/user/chats/");
export const createChat = api(appnamespace, "/user/chats/");

export const createMultipleAgentSession = api(
	appnamespace,
	"/user/multiagentchatsessions/",
);
export const updateMultiAgentSession = apiPut(
	appnamespace,
	"/user/multiagentchatsessions/:id/",
);
export const getMultiAgentSession = apiGet(
	appnamespace,
	"/user/multiagentchatsessions/",
);
export const getMultiAgentSessionChats = apiGet(
	appnamespace,
	"/user/multiagentchatsessions/:id/chats",
);

export const getWorkflowSession = apiGet(
	appnamespace,
	"/user/workflowsessions/",
);
export const createWorkflowSession = api(
	appnamespace,
	"/user/workflowsessions/",
);
export const updateWorkflowSession = apiPut(
	appnamespace,
	"/user/workflowsessions/:id/",
);
export const deleteWorkflowSession = apiPut(
	appnamespace,
	"/user/workflowsessions/:id/",
);
export const getWorkflowSessionChatGroups = apiGet(
	appnamespace,
	"/user/workflowsessions/:id/get-chatgroup/",
);

// get chatgroup chats
export const getWorkflowSessionChats = apiGet(
	appnamespace,
	"/user/workflowsessions/:id/get-chatgroup-chats/",
);
// create workflowsession chatgroup
export const createWorkflowSessionChatGroup = api(
	appnamespace,
	"/user/workflowsessions/:id/create-chatgroup/",
);
// delete workflowsession chatgroup
export const deleteWorkflowSessionChatGroup = api(
	appnamespace,
	"/user/workflowsessions/:id/delete-chatgroup/",
);

export const updateWorkflowSessionChatGroupOrder = api(
	appnamespace,
	"/user/workflowsessions/:id/update-chatgroup-order/",
);

export const getPromptHotness = apiGet(appnamespace, "/prompthotness/");

// get multiple agents user/multiple-agents/
export const getMultipleAgents = apiGet(appnamespace, "/user/multiple-agents/");
export const deleteMultipleAgent = api(
	appnamespace,
	"/user/multiple-agents/:id/",
);
export const createMultipleAgent = api(appnamespace, "/user/multiple-agents/");
export const updateMultipleAgent = apiPut(
	appnamespace,
	"/user/multiple-agents/:id/",
);

export interface CreateAutomatedWorkflowData {
	user: number | string; // 用户ID外键
	model_name: string; // 模型名称
	type: "plan" | "execute" | "reflect"; // 工作流类型
	session_id?: string; // 会话UUID
	query?: string; // 查询内容
	response?: any; // JSON响应内容
}

export const getAutomatedWorkflows = apiGet(
	appnamespace,
	"/user/automated-workflows/",
);
export const createAutomatedWorkflow = api<CreateAutomatedWorkflowData>(
	appnamespace,
	"/user/automated-workflows/",
);
export const updateAutomatedWorkflow = apiPut(
	appnamespace,
	"/user/automated-workflows/:id/",
);
export const deleteAutomatedWorkflow = api(
	appnamespace,
	"/user/automated-workflows/:id/",
);
export const getAutomatedWorkflowSessionHistory = apiGet(
	appnamespace,
	"/user/automated-workflows/get-session-history/",
);

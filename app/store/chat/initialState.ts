import { ChatMessage } from "@/app/types/chat";
import Locale, { getLang } from "../../locales";
import { ChatState } from "./types";
import { createMessage } from "./utils";

export const DEFAULT_CHAT_STATE: ChatState = {
	sessions: {},
	currentSessionId: null,
	total: 0,
	activeSessionIds: [],
};

export const DEFAULT_TOPIC = Locale.Store.DefaultTopic || "未命名话题";

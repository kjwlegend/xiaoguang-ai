"use client";
import React, {
	useState,
	useRef,
	useEffect,
	useCallback,
	useMemo,
} from "react";
import { MultiAgentMessageList } from "./messageList";
import styles from "@/app/(chat-pages)/chats/chat/chats.module.scss";
import { useMultipleAgentStore } from "@/app/store/multiagents/index";
import { MultiAgentChatMessage } from "@/app/store/multiagents/types";
import { CHAT_PAGE_SIZE } from "@/app/constant";

export function MultiAgentChatbody() {
	const { currentSession, getCurrentMessages } = useMultipleAgentStore();
	const messages = getCurrentMessages();
	const session = currentSession();

	const [displayMessages, setDisplayMessages] = useState<
		MultiAgentChatMessage[]
	>(messages ?? []);
	const [isLoading, setIsLoading] = useState(false);
	const [hasNextPage, setHasNextPage] = useState(true);

	const chatBodyRef = useRef<HTMLDivElement>(null);
	const [autoScroll, setAutoScroll] = useState(true);
	const mounted = useRef(true);

	useEffect(() => {
		mounted.current = true;
		return () => {
			mounted.current = false;
		};
	}, []);

	// 初始化和会话切换时的处理
	useEffect(() => {
		if (!mounted.current) return;

		if (!session) {
			setDisplayMessages([]);
			setHasNextPage(false);
			return;
		}

		if (session.messages?.length) {
			const totalMessages = session.messages.length;
			const initialMessages = session.messages.slice(-CHAT_PAGE_SIZE);
			setDisplayMessages(initialMessages);
			setHasNextPage(totalMessages > CHAT_PAGE_SIZE);
		} else {
			setDisplayMessages([]);
			setHasNextPage(false);
		}
	}, [session?.id]); // 只在会话ID改变时触发

	// 消息更新处理
	useEffect(() => {
		if (!session?.messages?.length || !messages?.length) return;

		const lastDisplayMessage = displayMessages[displayMessages.length - 1];
		const lastActualMessage = messages[messages.length - 1];

		// 只有当最新消息不同时才更新
		if (lastDisplayMessage?.id !== lastActualMessage?.id) {
			setDisplayMessages(
				messages.slice(-Math.max(displayMessages.length, CHAT_PAGE_SIZE)),
			);
		}
	}, [messages?.length]); // 只在消息数量改变时触发

	const handleScroll = useCallback(() => {
		if (chatBodyRef.current) {
			const { scrollTop, scrollHeight, clientHeight } = chatBodyRef.current;
			if (scrollTop === 0 && hasNextPage) {
				loadMoreMessages();
			}
			setAutoScroll(scrollHeight - scrollTop === clientHeight);
		}
	}, [hasNextPage]);

	const loadMoreMessages = useCallback(() => {
		if (!session?.messages?.length || !hasNextPage) return;

		setIsLoading(true);
		try {
			const currentLength = displayMessages.length;
			const newMessages = session.messages.slice(
				Math.max(0, session.messages.length - currentLength - CHAT_PAGE_SIZE),
				session.messages.length - currentLength,
			);

			setDisplayMessages((prevMessages) => {
				const uniqueMessages = newMessages.filter(
					(msg) => !prevMessages.some((prevMsg) => prevMsg.id === msg.id),
				);
				return [...uniqueMessages, ...prevMessages];
			});

			setHasNextPage(
				session.messages.length > currentLength + newMessages.length,
			);
		} finally {
			setIsLoading(false);
		}
	}, [session?.messages?.length, displayMessages.length, hasNextPage]);

	useEffect(() => {
		if (autoScroll && chatBodyRef.current) {
			chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
		}
	}, [displayMessages, autoScroll]);

	if (!session) {
		return null;
	}

	return (
		<div
			className={styles["chat-body"]}
			ref={chatBodyRef}
			onScroll={handleScroll}
		>
			<MultiAgentMessageList
				messages={displayMessages}
				isLoading={isLoading}
				hasNextPage={hasNextPage}
			/>
		</div>
	);
}

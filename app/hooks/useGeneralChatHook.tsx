"use client";
import { useDebouncedCallback } from "use-debounce";
import React, {
	useState,
	useRef,
	useEffect,
	useMemo,
	useCallback,
	Fragment,
} from "react";

import { getISOLang, getLang } from "@/app/locales";

import {
	SubmitKey,
	useAccessStore,
	Theme,
	useAppConfig,
	ModelType,
	useUserStore,
} from "@/app/store";
import { useChatStore } from "@/app/store/chat";

import Locale from "@/app/locales";

import styles from "@/app/(chat-pages)/chats/chat/chats.module.scss";

export function useSubmitHandler() {
	const config = useAppConfig();
	const submitKey = config.submitKey;
	const isComposing = useRef(false);

	useEffect(() => {
		const onCompositionStart = () => {
			isComposing.current = true;
		};
		const onCompositionEnd = () => {
			isComposing.current = false;
		};

		window.addEventListener("compositionstart", onCompositionStart);
		window.addEventListener("compositionend", onCompositionEnd);

		return () => {
			window.removeEventListener("compositionstart", onCompositionStart);
			window.removeEventListener("compositionend", onCompositionEnd);
		};
	}, []);

	const shouldSubmit = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
		if (e.key !== "Enter") return false;
		if (e.key === "Enter" && (e.nativeEvent.isComposing || isComposing.current))
			return false;
		return (
			(config.submitKey === SubmitKey.AltEnter && e.altKey) ||
			(config.submitKey === SubmitKey.CtrlEnter && e.ctrlKey) ||
			(config.submitKey === SubmitKey.ShiftEnter && e.shiftKey) ||
			(config.submitKey === SubmitKey.MetaEnter && e.metaKey) ||
			(config.submitKey === SubmitKey.Enter &&
				!e.altKey &&
				!e.ctrlKey &&
				!e.shiftKey &&
				!e.metaKey)
		);
	};

	return {
		submitKey,
		shouldSubmit,
	};
}

export function useScrollToBottom() {
	// for auto-scroll
	const scrollRef = useRef<HTMLDivElement>(null);
	const [autoScroll, setAutoScroll] = useState(true);

	function scrollDomToBottom() {
		const dom = scrollRef.current;
		console.log("dom", dom);
		if (dom) {
			requestAnimationFrame(() => {
				dom.scrollTo(0, 0);
				console.log("domscroll", dom.scrollHeight);
			});
		}
	}

	// auto scroll
	useEffect(() => {
		console.log("autoScroll", autoScroll);
		if (autoScroll) {
			scrollDomToBottom();
		}
	}, [autoScroll]);

	return {
		scrollRef,
		autoScroll,
		setAutoScroll,
		scrollDomToBottom,
	};
}

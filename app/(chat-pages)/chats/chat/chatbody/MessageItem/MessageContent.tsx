import React from "react";
import dynamic from "next/dynamic";
import { LoadingIcon } from "@/app/icons";
import styles from "@/app/(chat-pages)/chats/chat/chats.module.scss";
import { markdownThemes } from "@/app/components/markdown";

const Markdown = dynamic(
	async () => (await import("@/app/components/markdown")).Markdown,
	{
		loading: () => <LoadingIcon />,
	},
);

interface MessageContentProps {
	content: string;
	isLoading: boolean;
	isUser: boolean;
	onRightClick: (e: React.MouseEvent) => void;
	onDoubleClick: () => void;
}

const MessageContent: React.FC<MessageContentProps> = ({
	content,
	isLoading,
	isUser,
	onRightClick,
	onDoubleClick,
}) => {
	return (
		<Markdown
			content={content}
			loading={isLoading}
			onContextMenu={onRightClick}
			onDoubleClickCapture={onDoubleClick}
			config={{
				theme: markdownThemes.dark,
			}}
		/>
	);
};

export default MessageContent;

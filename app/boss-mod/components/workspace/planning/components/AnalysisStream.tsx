"use client";

import Markdown from "react-markdown";
import { cn } from "@/lib/utils";

interface AnalysisStreamProps {
	content: string;
	isStreaming: boolean;
}

export function AnalysisStream({ content, isStreaming }: AnalysisStreamProps) {
	return (
		<div className="relative rounded-lg border border-border bg-card p-4">
			<div
				className={cn(
					"prose prose-sm max-w-none dark:prose-invert",
					"prose-pre:border prose-pre:border-border prose-pre:bg-muted",
					"prose-code:rounded-md prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:text-foreground",
					"prose-headings:text-foreground prose-p:text-muted-foreground",
				)}
			>
				<Markdown>{content || "等待分析开始..."}</Markdown>
			</div>
			{isStreaming && (
				<div className="absolute bottom-2 right-2">
					<div className="flex items-center space-x-2">
						<div className="h-2 w-2 animate-pulse rounded-full bg-primary"></div>
						<span className="text-xs text-muted-foreground">分析中...</span>
					</div>
				</div>
			)}
		</div>
	);
}

import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { ChevronDown, ChevronUp, Brain } from "lucide-react";

interface MessageReasoningContentProps {
	reasoningContent?: string;
}

export const MessageReasoningContent: React.FC<
	MessageReasoningContentProps
> = ({ reasoningContent }) => {
	const [isExpanded, setIsExpanded] = useState(true);

	if (!reasoningContent) return null;

	return (
		<div className="mb-2">
			<Card className="my-2 border border-secondary/10 bg-gradient-to-b from-secondary/5 to-secondary/10 p-2 shadow-sm backdrop-blur-sm transition-all duration-300 hover:shadow-md">
				<div className="mb-1 flex items-center justify-between">
					<div className="flex items-center gap-3">
						<div className="rounded-lg bg-primary/10 p-1">
							<Brain className="h-3 w-3 text-primary/80" />
						</div>
						<div className="flex flex-row items-center gap-1">
							<span className="text-sm font-medium text-secondary-foreground">
								思考过程
							</span>
						</div>
					</div>
					<button
						onClick={() => setIsExpanded(!isExpanded)}
						className="rounded-full p-1.5 transition-all duration-200 hover:scale-105 hover:bg-secondary/20 active:scale-95"
					>
						{isExpanded ? (
							<ChevronUp className="h-4 w-4 text-muted-foreground" />
						) : (
							<ChevronDown className="h-4 w-4 text-muted-foreground" />
						)}
					</button>
				</div>

				{isExpanded && (
					<div className="mt-2 space-y-1">
						<div className="relative rounded-lg border border-secondary/10 bg-background/50 p-2 transition-all duration-200 hover:bg-secondary/5 hover:shadow-sm">
							<div className="prose prose-sm max-w-none dark:prose-invert">
								{reasoningContent.split("\n").map((line, index) => (
									<p key={index} className="my-1 text-sm text-muted-foreground">
										{line}
									</p>
								))}
							</div>
						</div>
					</div>
				)}
			</Card>
		</div>
	);
};

export default MessageReasoningContent;

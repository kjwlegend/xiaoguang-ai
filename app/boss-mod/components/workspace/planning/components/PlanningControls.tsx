import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Play, StopCircle } from "lucide-react";

interface PlanningControlsProps {
	isThinking: boolean;
	currentPrompt: string;
	onPromptChange: (value: string) => void;
	onStart: () => void;
	onStop: () => void;
}

export function PlanningControls({
	isThinking,
	currentPrompt,
	onPromptChange,
	onStart,
	onStop,
}: PlanningControlsProps) {
	return (
		<div className="space-y-4">
			<Textarea
				value={currentPrompt}
				onChange={(e) => onPromptChange(e.target.value)}
				placeholder="输入目标..."
				disabled={isThinking}
			/>
			<div className="flex justify-end space-x-2">
				{!isThinking ? (
					<Button
						onClick={onStart}
						disabled={!currentPrompt.trim()}
						className="w-24"
					>
						<Play className="mr-2 h-4 w-4" />
						开始
					</Button>
				) : (
					<Button onClick={onStop} variant="destructive" className="w-24">
						<StopCircle className="mr-2 h-4 w-4" />
						停止
					</Button>
				)}
			</div>
		</div>
	);
}

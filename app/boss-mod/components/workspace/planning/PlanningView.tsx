"use client";

import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { usePlanningState } from "./hooks/usePlanningState";
import { usePlanningSession } from "./hooks/usePlanningSession";
import { useThoughtManagement } from "./hooks/useThoughtManagement";
import { useEventHandling } from "./hooks/useEventHandling";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { LoadingState } from "./components/LoadingState";
import { ThoughtNode } from "./components/ThoughtNode";
import { ThinkingIndicator } from "./components/ThinkingIndicator";
import { PlanningControls } from "./components/PlanningControls";
import { useServices } from "@/app/boss-mod/contexts/service-context";

export function PlanningView() {
	const [currentPrompt, setCurrentPrompt] = useState("");
	const { isReady } = useServices();

	// 使用自定义hooks
	const { state, actions } = usePlanningState();
	const planningSession = usePlanningSession({ state, actions });
	const thoughtManagement = useThoughtManagement({
		session: state.session,
		updateThoughts: actions.updateThoughts,
	});

	// 事件处理
	useEventHandling({
		updateThoughts: actions.updateThoughts,
		setTaskSummary: actions.setTaskSummary,
		stopThinking: actions.stopThinking,
	});

	// 处理函数
	const handleStart = async () => {
		await planningSession.startSession(currentPrompt);
	};

	const handleStop = () => {
		planningSession.endSession();
	};

	if (!isReady) {
		return <LoadingState />;
	}

	return (
		<ErrorBoundary>
			<div className="flex h-full flex-col space-y-4 p-4">
				<PlanningControls
					isThinking={state.isThinking}
					currentPrompt={currentPrompt}
					onPromptChange={setCurrentPrompt}
					onStart={handleStart}
					onStop={handleStop}
				/>

				<ScrollArea className="flex-1">
					<div className="space-y-4 pr-4">
						{state.isThinking && <ThinkingIndicator />}
						{state.session?.thoughts.map((thought) => (
							<ThoughtNode
								key={thought.id}
								thought={thought}
								onApprove={planningSession.approveTask}
								onReject={planningSession.rejectTask}
								level={0}
							/>
						))}
					</div>
				</ScrollArea>
			</div>
		</ErrorBoundary>
	);
}

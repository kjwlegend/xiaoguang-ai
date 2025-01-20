"use client";

import { useState, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { usePlanningState } from "./hooks/usePlanningState";
import { usePlanningSession } from "./hooks/usePlanningSession";
import { useEventHandling } from "./hooks/useEventHandling";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { LoadingState } from "./components/LoadingState";
import { TaskGroupNode } from "./components/TaskGroupNode";
import { ThinkingIndicator } from "./components/ThinkingIndicator";
import { PlanningControls } from "./components/PlanningControls";
import { useServices } from "@/app/boss-mod/contexts/service-context";
import { useWorkspace } from "@/app/boss-mod/contexts/workspace";

export function PlanningView() {
	const [currentPrompt, setCurrentPrompt] = useState("");
	const { isReady } = useServices();
	const { state: workspaceState } = useWorkspace();
	const { state, actions } = usePlanningState();
	const planningSession = usePlanningSession({ state, actions });

	useEventHandling({
		stopThinking: actions.stopThinking,
	});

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
					constraints={state.constraints}
					onPromptChange={setCurrentPrompt}
					onConstraintsChange={actions.setConstraints}
					onStart={handleStart}
					onStop={handleStop}
				/>

				<ScrollArea className="flex-1">
					<div className="space-y-4 pr-4">
						{state.isThinking && <ThinkingIndicator />}
						{workspaceState.currentPlan?.taskGroups.map((group) => (
							<TaskGroupNode
								key={group.id}
								group={group}
								onApproveTask={planningSession.approveTask}
								onRejectTask={planningSession.rejectTask}
							/>
						))}
					</div>
				</ScrollArea>
			</div>
		</ErrorBoundary>
	);
}

"use client";

import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { usePlanningState } from "./hooks/usePlanningState";
import { usePlanningSession } from "./hooks/usePlanningSession";
import { useEventHandling } from "./hooks/useEventHandling";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { LoadingState } from "./components/LoadingState";
import { TaskGroupNode } from "./components/TaskGroupNode";
import { ThinkingIndicator } from "./components/ThinkingIndicator";
import { PlanningControls } from "./components/PlanningControls";
import { AnalysisStream } from "./components/AnalysisStream";
import { useServices } from "@/app/boss-mod/contexts/service-context";
import { useWorkspace } from "@/app/boss-mod/contexts/workspace";
import { ChevronDown, ChevronRight } from "lucide-react";

export function PlanningView() {
	const { isReady } = useServices();
	const { state: workspaceState } = useWorkspace();
	const { state, actions } = usePlanningState();
	const planningSession = usePlanningSession({
		state,
		actions,
		onAnalysisChunk: (chunk: string) => {
			actions.appendAnalysisContent(chunk);
		},
		onAnalysisStart: () => {
			actions.setAnalysisContent("");
		},
		onAnalysisEnd: () => {
			// 可以在这里添加分析完成的逻辑
			actions.setIsThinking(false);
		},
	});

	useEventHandling({
		stopThinking: actions.stopThinking,
	});

	const [isAnalysisExpanded, setIsAnalysisExpanded] = useState(true);

	const handleStart = async () => {
		await planningSession.startSession(state.currentPrompt);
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
					currentPrompt={state.currentPrompt}
					constraints={state.constraints}
					onPromptChange={actions.setCurrentPrompt}
					onConstraintsChange={actions.setConstraints}
					onStart={handleStart}
					onStop={handleStop}
				/>

				{state.analysisContent && (
					<div className="space-y-2">
						<button
							onClick={() => setIsAnalysisExpanded(!isAnalysisExpanded)}
							className="flex items-center text-sm text-muted-foreground transition-colors hover:text-foreground"
						>
							{isAnalysisExpanded ? (
								<>
									<ChevronDown className="mr-1 h-4 w-4 transition-transform duration-200" />
									收起分析
								</>
							) : (
								<>
									<ChevronRight className="mr-1 h-4 w-4 transition-transform duration-200" />
									展开分析
								</>
							)}
						</button>
						<div
							className="grid transition-all duration-200 ease-in-out"
							style={{
								gridTemplateRows: isAnalysisExpanded ? "1fr" : "0fr",
							}}
						>
							<div className="overflow-hidden">
								<AnalysisStream
									content={state.analysisContent}
									isStreaming={state.isThinking}
								/>
							</div>
						</div>
					</div>
				)}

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

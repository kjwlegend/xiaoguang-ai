import { useEffect } from "react";
import { useWorkspace } from "../contexts/workspace";
import { useServices } from "../contexts/service-context";
import { ActionNode, ExecutionStep } from "../services/execution/types";
import { ExecutionMetadata, TaskStatus } from "../services/tasks/types";

export function useWorkspaceActions() {
	const { state, updateState } = useWorkspace();
	const { services } = useServices();
	const { taskQueue, executionAgent } = services;
	console.log("action lisenting", services);

	useEffect(() => {
		if (!services) return;

		function createActionNode(taskId: string, taskContent: string): ActionNode {
			return {
				id: `action-${Date.now()}`,
				taskId,
				taskContent,
				status: "executing",
				timestamp: new Date().toISOString(),
				steps: [],
				metadata: {},
			};
		}

		const handleExecutionStarted = ({ taskId }: { taskId: string }) => {
			const task = state.currentPlan?.taskGroups
				.flatMap((group) => group.tasks)
				.find((task) => task.id === taskId);

			if (!task) return;

			// 检查是否已存在相同 taskId 的 action
			const existingAction = state.actions.find(
				(action) => action.taskId === taskId,
			);
			if (existingAction) return;

			const actionNode = createActionNode(taskId, task.title);
			updateState({
				actions: [...state.actions, actionNode],
			});
		};

		const handleExecutionCompleted = ({
			taskId,
			metadata,
		}: {
			taskId: string;
			metadata: ExecutionMetadata;
		}) => {
			console.log("[handleExecutionCompleted] Processing task:", taskId);
			updateState({
				actions: state.actions.map((action) =>
					action.taskId === taskId
						? { ...action, status: "completed" }
						: action,
				),
			});
		};
		const handleStepStarted = ({
			task,
			step,
			executedSteps,
		}: {
			task: any;
			step: ExecutionStep;
			executedSteps: ExecutionStep[];
		}) => {
			const currentAction = state.actions.find((a) => a.taskId === task.id);
			if (!currentAction) return;

			console.log("[handleStepStarted] Processing step:", {
				stepId: step.id,
				step,
				executedSteps,
			});

			updateState({
				actions: state.actions.map((action) =>
					action.taskId === task.id
						? {
								...action,
								steps: executedSteps,
							}
						: action,
				),
			});
		};

		const handleStepCompleted = ({
			task,
			step,
			result,
			executedSteps,
		}: {
			task: any;
			step: ExecutionStep;
			result: any;
			executedSteps: ExecutionStep[];
		}) => {
			const currentAction = state.actions.find((a) => a.taskId === task.id);
			if (!currentAction) return;

			console.log("[handleStepCompleted] Processing step:", {
				stepId: step.id,
				step,
				result,
				executedSteps,
			});

			const stepIndex = currentAction.steps.findIndex((s) => s.id === step.id);
			if (stepIndex === -1) return;

			const updatedSteps = currentAction.steps.map((s, index) => {
				if (s.id === step.id) {
					return {
						...s,
						...step,
						status: "completed" as TaskStatus,
						result: {
							...(s.result || {}),
							...result,
						},
					};
				}
				if (index < stepIndex) {
					return {
						...s,
						status: "completed" as TaskStatus,
					};
				}
				return s;
			});

			updateState({
				actions: state.actions.map((action) =>
					action.taskId === task.id
						? {
								...action,
								steps: updatedSteps,
							}
						: action,
				),
			});
		};

		const handleStepFailed = ({
			task,
			step,
			error,
		}: {
			task: any;
			step: ExecutionStep;
			error: Error;
		}) => {
			const currentAction = state.actions.find((a) => a.taskId === task.id);
			if (!currentAction) return;

			console.log("[handleStepFailed] Processing failed step:", {
				stepId: step.id,
				error: error.message,
			});

			updateState({
				actions: state.actions.map((action) =>
					action.taskId === task.id
						? {
								...action,
								status: "failed" as TaskStatus,
								steps: action.steps.map((s) =>
									s.id === step.id
										? {
												...s,
												...step,
												status: "failed" as TaskStatus,
												error: error.message,
												timestamp: new Date().toISOString(),
											}
										: s,
								),
							}
						: action,
				),
			});
		};

		// 注册事件监听
		taskQueue.on("execution:started", handleExecutionStarted);
		taskQueue.on("execution:completed", handleExecutionCompleted);
		executionAgent.on("step:started", handleStepStarted);
		executionAgent.on("step:completed", handleStepCompleted);
		executionAgent.on("step:failed", handleStepFailed);

		// 清理函数
		return () => {
			taskQueue.off("execution:started", handleExecutionStarted);
			taskQueue.off("execution:completed", handleExecutionCompleted);
			executionAgent.off("step:started", handleStepStarted);
			executionAgent.off("step:completed", handleStepCompleted);
			executionAgent.off("step:failed", handleStepFailed);
		};
	}, [
		state.currentPlan,
		state.actions,
		taskQueue,
		executionAgent,
		updateState,
	]);
}

import { useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { useWorkspace } from "@/app/boss-mod/contexts/workspace";
import { useServices } from "@/app/boss-mod/contexts/service-context";
import type { TaskNode } from "@/app/boss-mod/services/tasks/types";
import type { PlanningState, usePlanningState } from "./usePlanningState";
import type { PlanningConstraints } from "../types";

interface UsePlanningSessionOptions {
	state: PlanningState;
	actions: ReturnType<typeof usePlanningState>["actions"];
	onAnalysisChunk?: (chunk: string) => void;
	onAnalysisStart?: () => void;
	onAnalysisEnd?: () => void;
}

export function usePlanningSession({
	state,
	actions,
	onAnalysisChunk,
	onAnalysisStart,
	onAnalysisEnd,
}: UsePlanningSessionOptions) {
	const { toast } = useToast();
	const { state: workspaceState, updateState } = useWorkspace();
	const { services, isReady } = useServices();
	const { planningService } = services;

	const startSession = useCallback(
		async (goal: string) => {
			if (!isReady) {
				toast({
					title: "服务未就绪",
					description: "请等待服务初始化完成",
					variant: "destructive",
				});
				return;
			}

			try {
				actions.startThinking(goal);
				onAnalysisStart?.();

				// 初始化新的会话
				const newSession = {
					id: `session-${Date.now()}`,
					goal,
					status: "thinking" as const,
					thoughts: [],
					taskSummary: "",
					constraints: state.constraints,
				};
				actions.updateSession(newSession);

				// 清理现有计划
				planningService.clear();

				// 创建新的计划，传入分析回调
				const plan = await planningService.createPlan(
					{
						projectId: workspaceState.projectId,
						goal,
						constraints: {
							background: state.constraints.background,
							audience: state.constraints.audience,
							language: state.constraints.language,
							style: state.constraints.style,
							customRequirements: state.constraints.customRequirements,
						},
					},
					onAnalysisChunk,
				);

				onAnalysisEnd?.();

				// 更新工作区状态
				await updateState({
					goal,
					taskSummary: plan.taskSummary,
					constraints: state.constraints,
					currentPlan: plan,
				});
				actions.stopThinking();
			} catch (error) {
				console.error("[PlanningSession] Failed to start session:", error);
				toast({
					title: "启动会话失败",
					description: error instanceof Error ? error.message : "未知错误",
					variant: "destructive",
				});
				actions.stopThinking();
				onAnalysisEnd?.();
			}
		},
		[
			isReady,
			actions,
			planningService,
			workspaceState,
			updateState,
			toast,
			state.constraints,
			onAnalysisChunk,
			onAnalysisStart,
			onAnalysisEnd,
		],
	);

	const pauseSession = useCallback(() => {
		if (state.session) {
			actions.pauseThinking();
			// TODO: 实现暂停功能
		}
	}, [state.session, actions]);

	const resumeSession = useCallback(() => {
		if (state.session) {
			actions.resumeThinking();
			// TODO: 实现恢复功能
		}
	}, [state.session, actions]);

	const endSession = useCallback(async () => {
		try {
			actions.stopThinking();

			if (state.session) {
				// 保存最终状态
				await updateState({
					thoughts: state.session.thoughts,
					goal: state.session.goal,
					taskSummary: state.session.taskSummary,
				});
			}

			// 清理服务状态
			planningService.clear();
		} catch (error) {
			console.error("[PlanningSession] Failed to end session:", error);
			toast({
				title: "结束会话失败",
				description: error instanceof Error ? error.message : "未知错误",
				variant: "destructive",
			});
		}
	}, [state.session, actions, updateState, planningService, toast]);

	const approveTask = useCallback(
		async (taskId: string) => {
			try {
				await planningService.approveTask(taskId);
				toast({
					description: "任务已批准",
				});
			} catch (error) {
				console.error("[PlanningSession] Failed to approve task:", error);
				toast({
					title: "批准任务失败",
					description: error instanceof Error ? error.message : "未知错误",
					variant: "destructive",
				});
			}
		},
		[planningService, toast],
	);

	const rejectTask = useCallback(
		async (taskId: string) => {
			try {
				await planningService.rejectTask(taskId);
				toast({
					description: "任务已拒绝",
				});
			} catch (error) {
				console.error("[PlanningSession] Failed to reject task:", error);
				toast({
					title: "拒绝任务失败",
					description: error instanceof Error ? error.message : "未知错误",
					variant: "destructive",
				});
			}
		},
		[planningService, toast],
	);

	return {
		startSession,
		pauseSession,
		resumeSession,
		endSession,
		approveTask,
		rejectTask,
	};
}

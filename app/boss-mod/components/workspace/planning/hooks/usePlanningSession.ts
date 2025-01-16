import { useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { useWorkspace } from "@/app/boss-mod/contexts/workspace";
import { useServices } from "@/app/boss-mod/contexts/service-context";
import type { ThoughtNode } from "@/app/boss-mod/types";
import type { PlanningState } from "./usePlanningState";

interface UsePlanningSessionProps {
	state: PlanningState;
	actions: {
		startThinking: (prompt: string) => void;
		stopThinking: () => void;
		pauseThinking: () => void;
		resumeThinking: () => void;
		updateSession: (session: any) => void;
		updateThoughts: (thoughts: ThoughtNode[]) => void;
		clearSession: () => void;
		setGoal: (goal: string) => void;
		setTaskSummary: (summary: string) => void;
	};
}

export function usePlanningSession({
	state,
	actions,
}: UsePlanningSessionProps) {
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
				// 初始化新的会话
				const newSession = {
					id: `session-${Date.now()}`,
					goal,
					status: "thinking" as const,
					thoughts: [],
					taskSummary: "",
				};
				actions.updateSession(newSession);

				// 清理现有计划
				planningService.clear();

				// 创建新的计划
				const plan = await planningService.createPlan({
					projectId: workspaceState.projectId,
					goal,
					model: "gpt-4o",
					constraints: {
						background: "",
						audience: "",
						language: "",
						style: "",
					},
				});

				// 更新工作区状态
				await updateState({
					goal,
					taskSummary: plan.taskSummary,
					currentPlan: plan,
				});
			} catch (error) {
				console.error("[PlanningSession] Failed to start session:", error);
				toast({
					title: "启动会话失败",
					description: error instanceof Error ? error.message : "未知错误",
					variant: "destructive",
				});
				actions.stopThinking();
			}
		},
		[isReady, actions, planningService, workspaceState, updateState, toast],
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

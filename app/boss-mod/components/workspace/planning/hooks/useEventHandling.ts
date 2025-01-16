import { useEffect } from "react";
import type {
	PlanningResult,
	PlanningTask,
	TaskGroup,
} from "@/app/boss-mod/services/planning/types";
import { useServices } from "@/app/boss-mod/contexts/service-context";
import { useWorkspace } from "@/app/boss-mod/contexts/workspace";
import { useToast } from "@/hooks/use-toast";
import { TaskStatus } from "@/app/boss-mod/services/tasks/types";

interface UseEventHandlingProps {
	stopThinking: () => void;
}

export function useEventHandling({ stopThinking }: UseEventHandlingProps) {
	const { services } = useServices();
	const { state, updateState } = useWorkspace();
	const { toast } = useToast();
	const { planningService } = services;

	useEffect(() => {
		if (!planningService) return;

		const handlePlanCreated = (plan: PlanningResult) => {
			updateState({
				currentPlan: plan,
				taskSummary: plan.taskSummary,
			});
		};

		const handlePlanCompleted = () => {
			toast({
				title: "计划完成",
				description: "所有任务已完成",
			});
			stopThinking();
		};

		const handlePlanFailed = (error: Error) => {
			toast({
				title: "计划失败",
				description: error.message,
				variant: "destructive",
			});
			stopThinking();
		};

		const handleTaskStatusUpdated = (
			taskId: string | { taskId: string },
			status: TaskStatus,
		) => {
			// 确保 taskId 是字符串
			const actualTaskId = typeof taskId === "string" ? taskId : taskId.taskId;

			const originalPlan = state.currentPlan;
			if (!originalPlan) {
				return;
			}
			const updatedPlan = {
				...originalPlan,
				taskGroups: originalPlan.taskGroups.map((group) => ({
					...group,
					tasks: group.tasks.map((task) =>
						task.id === actualTaskId ? { ...task, status } : task,
					),
				})),
			};

			updateState({
				...state,
				currentPlan: updatedPlan,
			});
		};
		const handleTaskApproved = (taskId: string) => {
			// 确保我们传递的是正确的 TaskStatus 类型
			handleTaskStatusUpdated(taskId, "approved");
		};
		const handleTaskRejected = (taskId: string) => {
			handleTaskStatusUpdated(taskId, "rejected");
		};

		// 注册事件监听
		planningService.on("plan:created", handlePlanCreated);
		planningService.on("plan:completed", handlePlanCompleted);
		planningService.on("plan:failed", handlePlanFailed);
		planningService.on("task:statusUpdated", handleTaskStatusUpdated);
		planningService.on("task:approved", handleTaskApproved);
		planningService.on("task:rejected", handleTaskRejected);

		// 清理函数
		return () => {
			planningService.off("plan:created", handlePlanCreated);
			planningService.off("plan:completed", handlePlanCompleted);
			planningService.off("plan:failed", handlePlanFailed);
			planningService.off("task:statusUpdated", handleTaskStatusUpdated);
			planningService.off("task:approved", handleTaskApproved);
			planningService.off("task:rejected", handleTaskRejected);
		};
	}, [planningService, updateState, stopThinking, toast]);
}

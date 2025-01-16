import { useEffect } from "react";
import type { ThoughtNode } from "@/app/boss-mod/types";
import type { PlanningResult } from "@/app/boss-mod/services/planning/types";
import { useServices } from "@/app/boss-mod/contexts/service-context";
import { useToast } from "@/hooks/use-toast";
import { convertPlanToThoughts } from "../utils/converter";

interface UseEventHandlingProps {
	updateThoughts: (thoughts: ThoughtNode[]) => void;
	setTaskSummary: (summary: string) => void;
	stopThinking: () => void;
}

export function useEventHandling({
	updateThoughts,
	setTaskSummary,
	stopThinking,
}: UseEventHandlingProps) {
	const { services } = useServices();
	const { toast } = useToast();
	const { planningService } = services;

	useEffect(() => {
		if (!planningService) return;

		const handlePlanCreated = (plan: PlanningResult) => {
			const thoughts = convertPlanToThoughts(plan);
			updateThoughts(thoughts);
			setTaskSummary(plan.taskSummary);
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

		// 注册事件监听
		planningService.on("plan:created", handlePlanCreated);
		planningService.on("plan:completed", handlePlanCompleted);
		planningService.on("plan:failed", handlePlanFailed);

		// 清理函数
		return () => {
			planningService.off("plan:created", handlePlanCreated);
			planningService.off("plan:completed", handlePlanCompleted);
			planningService.off("plan:failed", handlePlanFailed);
		};
	}, [planningService, updateThoughts, setTaskSummary, stopThinking, toast]);
}

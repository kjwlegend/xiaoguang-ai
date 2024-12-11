"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TaskQueue } from "./TaskQueue";
import { SystemStatus } from "./SystemStatus";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useState, useEffect } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import type { ThoughtNode } from "@/app/boss-mod/types";
import { useWorkspace } from "../../contexts/workspace";
import { storage } from "../../services/storage/indexed-db";
import { useToast } from "@/hooks/use-toast";
import { PlanningService } from "@/app/boss-mod/services/planning";
import { TaskManager } from "@/app/boss-mod/services/tasks/manager";
import { MemoryService } from "@/app/boss-mod/services/memory/types";
import { memoryService } from "@/app/boss-mod/services/memory";
import type { Task } from "@/app/boss-mod/services/tasks/types";
import { UserStats, useChatBalanceStore } from "./UserStats";
import { ModelSelector } from "./ModelSelector";
import { ModelType } from "@/app/store/config";

interface TaskStats {
	totalExecutions: number;
	remainingExecutions: number;
	completedTasks: number;
	pendingTasks: number;
}

export function AgentControlPanel() {
	const { toast } = useToast();
	const { clear: clearWorkspace } = useWorkspace();
	const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
	const [isPaused, setIsPaused] = useState(true);
	const [planningModel, setPlanningModel] = useState<ModelType>("gpt-4o");
	const [memoryModel, setMemoryModel] = useState<ModelType>("gpt-4o");
	const [actionModel, setActionModel] = useState<ModelType>("gpt-4o");

	// 添加任务列表状态
	const [thoughts, setThoughts] = useState<ThoughtNode[]>([]);

	// 从 workspace 加载状态
	const { state: workspaceState } = useWorkspace();

	// 添加 PlanningService 实例
	const [planningService] = useState(() => new PlanningService(memoryService));
	const [taskManager] = useState(() => new TaskManager());

	const hasBalance = useChatBalanceStore((state) => state.hasBalance);

	// 监听 workspace 状态变化
	useEffect(() => {
		if (workspaceState) {
			setThoughts(workspaceState.thoughts);
		}
	}, [workspaceState]);

	// 监听任务状态变化
	useEffect(() => {
		const handleTaskStatusChange = (task: Task) => {
			if (task.status === "approved" && !isPaused) {
				planningService.executeTask(task.id).catch((error) => {
					console.error("[AgentControl] Failed to execute task:", error);
					toast({
						title: "任务执行失败",
						description: error instanceof Error ? error.message : "未知错误",
						variant: "destructive",
					});
				});
			}
		};

		taskManager.on("taskUpdated", handleTaskStatusChange);
		return () => {
			taskManager.off("taskUpdated", handleTaskStatusChange);
		};
	}, [planningService, isPaused, toast, taskManager]);

	const handleTaskClick = (taskId: string) => {
		setSelectedTaskId(taskId);
	};

	const handleReset = async () => {
		try {
			console.log("[AgentControl] Starting system reset...");

			// 1. 清理 workspace 状态
			await clearWorkspace();

			// 2. 清理 IndexedDB 数据
			await storage.clear();

			// 3. 重置本地状态
			setSelectedTaskId(null);
			setIsPaused(false);
			setPlanningModel("gpt-4o");
			setMemoryModel("gpt-4o");
			setActionModel("gpt-4o");

			// 4. 重置任务列表和统计
			setThoughts([]);

			// 5. 重置任务管理器
			taskManager.clear();

			console.log("[AgentControl] System reset completed");

			toast({
				title: "系统已重置",
				description: "所有数据已清除",
				variant: "default",
			});
		} catch (error) {
			console.error("[AgentControl] Reset failed:", error);
			toast({
				title: "重置失败",
				description: error instanceof Error ? error.message : "未知错误",
				variant: "destructive",
			});
		}
	};

	const handleResetClick = () => {
		if (window.confirm("确定要重置系统吗？这将清除所有数据！")) {
			handleReset();
		}
	};

	const handlePauseResume = () => {
		if (!hasBalance) {
			toast({
				title: "对话额度不足",
				description: "请充值后继续使用",
				variant: "destructive",
			});
			return;
		}

		try {
			if (isPaused) {
				console.log("[AgentControl] Starting task execution");
				planningService.resumeExecution();

				// 检查是否有待执行的已批准任务
				const approvedTasks = taskManager
					.getAllTasks()
					.filter(
						(task: Task) =>
							task.status === "approved" &&
							!planningService.isTaskQueued(task.id),
					);

				if (approvedTasks.length > 0) {
					console.log(
						"[AgentControl] Processing approved tasks:",
						approvedTasks,
					);
					approvedTasks.forEach((task: Task) => {
						planningService.executeTask(task.id).catch((error) => {
							console.error(
								`[AgentControl] Failed to execute task ${task.id}:`,
								error,
							);
						});
					});
				}
			} else {
				console.log("[AgentControl] Pausing task execution");
				planningService.pauseExecution();
			}

			setIsPaused(!isPaused);
			toast({
				description: isPaused ? "开始执行任务" : "已暂停执行",
			});
		} catch (error) {
			console.error("[AgentControl] Failed to toggle execution state:", error);
			toast({
				title: "操作失败",
				description: error instanceof Error ? error.message : "未知错误",
				variant: "destructive",
			});
		}
	};

	return (
		<div className="flex h-full flex-col space-y-4 p-4">
			{/* Goal Input */}
			<div className="space-y-2">
				<h2 className="text-lg font-semibold">目标设定</h2>
				<div className="flex space-x-2">
					<Input placeholder="输入你的目标..." />
					<Button>开始</Button>
				</div>
			</div>

			{/* Task Controls */}
			<div className="space-y-2 border-t pt-4">
				<h3 className="font-medium">任务控制</h3>
				<div className="flex space-x-2">
					<Button
						variant={isPaused ? "default" : "secondary"}
						size="sm"
						onClick={handlePauseResume}
						disabled={!hasBalance}
					>
						{isPaused ? (
							<>
								<Play className="mr-2 h-4 w-4" />
								开始执行
							</>
						) : (
							<>
								<Pause className="mr-2 h-4 w-4" />
								暂停执��
							</>
						)}
					</Button>
					<Button
						variant="outline"
						size="sm"
						onClick={handleResetClick}
						className="text-red-500 hover:bg-red-50 hover:text-red-600"
					>
						<RotateCcw className="mr-2 h-4 w-4" />
						重置系统
					</Button>
				</div>
			</div>

			{/* User Stats */}
			<UserStats />

			{/* System Status */}
			<SystemStatus />

			{/* Model Selection */}
			<ModelSelector
				planningModel={planningModel}
				memoryModel={memoryModel}
				actionModel={actionModel}
				onPlanningModelChange={setPlanningModel}
				onMemoryModelChange={setMemoryModel}
				onActionModelChange={setActionModel}
			/>

			{/* Task Queue */}
			<div className="flex-1 overflow-auto">
				<TaskQueue thoughts={thoughts} onTaskClick={handleTaskClick} />
			</div>
		</div>
	);
}

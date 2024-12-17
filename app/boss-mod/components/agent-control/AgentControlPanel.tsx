"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TaskQueue } from "./TaskQueue";
import { SystemStatus } from "./SystemStatus";

import { useState, useEffect } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import type {
	BaseTask,
	PlanningResult,
	TaskStatus,
	TaskType,
} from "@/app/boss-mod/types";
import { useWorkspace } from "../../contexts/workspace";
import { storage } from "../../services/storage/indexed-db";
import { useToast } from "@/hooks/use-toast";
import { PlanningService, Task } from "@/app/boss-mod/services/planning";
import { TaskManager } from "@/app/boss-mod/services/tasks/manager";
import { memoryService } from "@/app/boss-mod/services/memory";
import type { MemoryService } from "@/app/boss-mod/services/memory/types";
import { UserStats, useChatBalanceStore } from "./UserStats";
import { ModelSelector } from "./ModelSelector";
import { useServices } from "../../contexts/service-context";
import { ThoughtNode } from "@/app/boss-mod/types";
// 定义模型类型
export type ModelType = "gpt-4o" | "deepseek-chat" | "doubao-pro-32k";

interface TaskStats {
	totalExecutions: number;
	remainingExecutions: number;
	completedTasks: number;
	pendingTasks: number;
}

// 确保 memoryService 实现了 MemoryService 接口
const typedMemoryService = memoryService as MemoryService;

export function AgentControlPanel() {
	const { toast } = useToast();
	const {
		state: workspaceState,
		clear: clearWorkspace,
		updateState,
	} = useWorkspace();
	const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
	const [isPaused, setIsPaused] = useState(true);
	const [planningModel, setPlanningModel] = useState<ModelType>("gpt-4o");
	const [memoryModel, setMemoryModel] = useState<ModelType>("gpt-4o");
	const [actionModel, setActionModel] = useState<ModelType>("gpt-4o");

	// 添加任务列表状态
	const [thoughts, setThoughts] = useState<ThoughtNode[]>([]);

	// 添加 PlanningService 实例
	const { services } = useServices();
	const { planningService, taskManager } = services;

	const hasBalance = useChatBalanceStore((state) => state.hasBalance);

	// 监听 workspace 状态变化
	useEffect(() => {
		if (workspaceState) {
			console.log("Thoughts updated:", workspaceState.thoughts);
			setThoughts(workspaceState.thoughts);
		}
	}, [workspaceState]);
	// 监听任务状态变化
	useEffect(() => {
		// 处理新任务添加事件
		const handleTaskAdded = (task: BaseTask) => {
			// console.log("[AgentControl] Task added:", task);
		};

		// 处理任务状态更新事件
		const handleTaskUpdated = (task: BaseTask) => {
			console.log("[AgentControl] Task status changed:", task);
			// 如果任务被批准且系统未暂停,则执行该任务
			if (task.status === "approved" && !isPaused) {
				console.log("[AgentControl] Executing approved task:", task.id);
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

		// 注册事件监听器
		taskManager.on("taskAdded", handleTaskAdded);
		taskManager.on("taskUpdated", handleTaskUpdated);

		// 清理函数,移除事件监听器
		return () => {
			taskManager.off("taskAdded", handleTaskAdded);
			taskManager.off("taskUpdated", handleTaskUpdated);
		};
	}, [planningService, isPaused, toast, taskManager]);

	// 监听计划状态变化
	useEffect(() => {
		// TODO : 这里有bug，需要修复
		const handlePlanStateUpdated = async (plan: PlanningResult) => {
			console.log("[AgentControl] Plan state updated:", plan);

			const updatedThoughts = plan.taskGroups.map((group) => ({
				id: group.id,
				type: "task_group" as TaskType,
				title: group.title,
				content: group.title,
				description: group.title,
				status: "pending" as TaskStatus,
				timestamp: new Date().toISOString(),
				priority: 1,
				dependencies: [],
				children: group.tasks.map((task) => ({
					id: task.id,
					type: "task" as TaskType,
					title: task.title,
					content: task.description,
					description: task.description,
					status: task.status,
					timestamp: new Date().toISOString(),
					priority: task.priority || 1,
					dependencies: task.dependencies || [],
					metadata: {
						groupId: group.id,
						priority: task.priority,
						dependencies: task.dependencies,
					},
				})),
			})) as ThoughtNode[];

			await updateState({ thoughts: updatedThoughts });
		};

		planningService.on("planStateUpdated", handlePlanStateUpdated);

		return () => {
			planningService.off("planStateUpdated", handlePlanStateUpdated);
		};
	}, [planningService, updateState]);

	// 处理任务点击事件
	const handleTaskClick = (taskId: string) => {
		setSelectedTaskId(taskId);
	};

	// 重置系统的处理函数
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

	// 处理重置按钮点击事件,显示确认对话框
	const handleResetClick = () => {
		if (window.confirm("确定要重置系统吗？这将清除所有数据！")) {
			handleReset();
		}
	};

	// 处理暂停/恢复执行的函数
	const handlePauseResume = async () => {
		// 检查用户是否有足够的对话额度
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
				// 恢复执行
				console.log("[AgentControl] Starting task execution");
				planningService.resumeExecution();

				// 调试当前状态
				console.log("[AgentControl] Debugging current state");
				try {
					planningService.debugPlanState();
				} catch (error) {
					console.error("[AgentControl] Debug state error:", error);
				}

				// 获取所有任务并检查待执行的已批准任务
				const allTasks = taskManager.getAllTasks();
				console.log("[AgentControl] Task manager state:", {
					taskCount: allTasks.length,
					taskMap: taskManager,
				});

				// 过滤出已批准但未在执行队列中的任务
				const approvedTasks = allTasks.filter(
					(task: Task) =>
						task.status === "approved" &&
						!planningService.isTaskQueued(task.id),
				);

				console.log("[AgentControl] Found approved tasks:", approvedTasks);

				if (approvedTasks.length > 0) {
					// 执行所有已批准的任务
					console.log(
						"[AgentControl] Processing approved tasks:",
						approvedTasks,
					);
					await Promise.all(
						approvedTasks.map((task: Task) =>
							planningService.executeTask(task.id).catch((error) => {
								console.error(
									`[AgentControl] Failed to execute task ${task.id}:`,
									error,
								);
							}),
						),
					);
				} else {
					console.log("[AgentControl] No approved tasks found");
				}
			} else {
				// 暂停执行
				console.log("[AgentControl] Pausing task execution");
				planningService.pauseExecution();
			}

			// 更新暂停状态并显示提示
			setIsPaused(!isPaused);
			toast({
				description: isPaused ? "开始执行任务" : "已暂停执行",
			});
		} catch (error) {
			console.error("[AgentControl] Error toggling execution:", error);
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
								暂停执行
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

"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TaskQueue } from "./TaskQueue";
import { SystemStatus } from "./SystemStatus";

import { useState, useEffect } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { BaseTask } from "../../services/tasks/types";
import { PlanningResult } from "../../services/planning/types";
import { TaskType, TaskStatus, Task } from "../../services/tasks/types";
import { useWorkspace } from "../../contexts/workspace";
import { storage } from "../../services/storage/indexed-db";
import { useToast } from "@/hooks/use-toast";
import { memoryService } from "@/app/boss-mod/services/memory";
import type { MemoryService } from "@/app/boss-mod/services/memory/types";
import { UserStats, useChatBalanceStore } from "./UserStats";
import { ModelSelector } from "./ModelSelector";
import { useServices } from "../../contexts/service-context";
// 定义模型类型
export type ModelType = "gpt-4o" | "deepseek-chat" | "doubao-pro-32k";

export function AgentControlPanel() {
	const { toast } = useToast();
	const {
		state: workspaceState,
		clear: clearWorkspace,
		updateState,
	} = useWorkspace();
	const { services } = useServices();
	const { taskQueue, taskManager, planningService } = services;

	const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
	const [isPaused, setIsPaused] = useState(true);
	const [planningModel, setPlanningModel] = useState<ModelType>("gpt-4o");
	const [memoryModel, setMemoryModel] = useState<ModelType>("gpt-4o");
	const [actionModel, setActionModel] = useState<ModelType>("gpt-4o");

	// 添加任务列表状态
	const [tasksList, setTasksList] = useState<Task[]>([]);

	// 添加 PlanningService 实例

	const hasBalance = useChatBalanceStore((state) => state.hasBalance);

	// 监听任务变化
	useEffect(() => {
		const handleTasksUpdate = () => {
			const currentTasks = taskManager.getAllTasks();
			setTasksList(currentTasks);
			console.log("Tasks updated:", currentTasks);
		};

		// 订阅任务管理器的更新事件
		taskManager.subscribe(handleTasksUpdate);

		// 初始加载
		handleTasksUpdate();

		// 清理订阅
		return () => taskManager.unsubscribe(handleTasksUpdate);
	}, [taskManager]);

	// 处理任务点击事件
	const handleTaskClick = (taskId: string) => {
		setSelectedTaskId(taskId);
	};

	// 重置系统的处理函数
	const handleReset = async () => {
		try {
			console.log("[AgentControl] Starting system reset...");

			// 1. clear service
			await services.cleanup();
			// 2. 清理 IndexedDB 数据
			await storage.clear();

			// 3. 重置本地状态
			setSelectedTaskId(null);
			setIsPaused(false);
			setPlanningModel("gpt-4o");
			setMemoryModel("gpt-4o");
			setActionModel("gpt-4o");

			// 4. 重置任务列表和统计
			setTasksList([]);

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
				taskQueue.resume();

				// 获取所有任务并检查待执行的已批准任务
				const allTasks = taskManager.getAllTasks();

				// 过滤出已批准但未在执行队列中的任务
				const approvedTasks = allTasks.filter(
					(task: Task) => task.status === "approved",
				);

				console.log("[AgentControl] Found approved tasks:", approvedTasks);
			} else {
				// 暂停执行
				console.log("[AgentControl] Pausing task execution");
				taskQueue.pause();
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
				<TaskQueue tasksList={tasksList} onTaskClick={handleTaskClick} />
			</div>
		</div>
	);
}

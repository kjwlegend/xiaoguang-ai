"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TaskQueue } from "./TaskQueue";
import { SystemStatus } from "./SystemStatus";

import { useState, useEffect } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { BaseTask, QueueStatus } from "../../services/tasks/types";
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
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion";

import { Brain, Database, FileOutput, RefreshCcw } from "lucide-react";
import { workspaceManager } from "../../services/workspace/manager";

import type { ModelType } from "@/app/services/llm/types";

// 添加重置类型定义
interface ResetOptions {
	planning?: boolean;
	memory?: boolean;
	action?: boolean;
	output?: boolean;
}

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
	const [queueStatus, setQueueStatus] = useState<
		"idle" | "processing" | "paused"
	>("idle");

	// 添加 PlanningService 实例

	const hasBalance = useChatBalanceStore((state) => state.hasBalance);

	const [dailyUsage, setDailyUsage] = useState<number>(0);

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

	// 监听任务队列状态
	useEffect(() => {
		const handleTaskQueueUpdate = (status: QueueStatus) => {
			setQueueStatus(status);
			console.log("[AgentControl] Task queue status updated:", status);
		};

		const unsubscribe = taskQueue.subscribe(handleTaskQueueUpdate);
		return () => unsubscribe();
	}, [taskQueue]);

	// 监听用量变化
	useEffect(() => {
		// 初始加载用量
		const loadUsage = async () => {
			const dailyUsage = await workspaceManager.getDailyUsage();
			setDailyUsage(dailyUsage);
		};

		loadUsage();
	}, []);

	// 处理任务点击事件
	const handleTaskClick = (taskId: string) => {
		setSelectedTaskId(taskId);
	};

	// 重置系统的处理函数
	const handleReset = async (options: ResetOptions) => {
		try {
			console.log("[AgentControl] Starting partial system reset...", options);

			if (options.planning) {
				await services.planningService.clear();
				setPlanningModel("gpt-4o");
			}

			if (options.memory) {
				await memoryService.clear();
				setMemoryModel("gpt-4o");
			}

			if (options.action) {
				await services.taskManager.clear();
				setActionModel("gpt-4o");
				setTasksList([]);
			}

			if (options.output) {
				await storage.clear();
			}

			// 如果所有选项都为 true，则执行完整重置
			if (Object.values(options).every((value) => value === true)) {
				await services.cleanup();
				await storage.clear();
				setSelectedTaskId(null);
				setIsPaused(true);
			}

			toast({
				title: "重置完成",
				description: "已重置选定的系统组件",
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
			handleReset({ planning: true, memory: true, action: true, output: true });
		}
	};

	// 添加重置按钮配置
	const resetButtons = [
		{
			key: "planning",
			label: "重置规划",
			color: "yellow",
			icon: Brain,
			onClick: () => handleReset({ planning: true }),
		},
		{
			key: "memory",
			label: "重置记忆",
			color: "blue",
			icon: Database,
			onClick: () => handleReset({ memory: true }),
		},
		{
			key: "action",
			label: "重置行动",
			color: "green",
			icon: Play,
			onClick: () => handleReset({ action: true }),
		},
		{
			key: "output",
			label: "重置输出",
			color: "purple",
			icon: FileOutput,
			onClick: () => handleReset({ output: true }),
		},
		{
			key: "all",
			label: "重置全部",
			color: "red",
			icon: RefreshCcw,
			onClick: () =>
				handleReset({
					planning: true,
					memory: true,
					action: true,
					output: true,
				}),
		},
	] as const;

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
			{/* Task Controls */}
			<div className="space-y-2 border-t pt-4">
				<h3 className="font-medium">系统状态</h3>
				<div className="flex flex-wrap gap-2">
					<Button
						variant={isPaused ? "default" : "secondary"}
						size="sm"
						onClick={handlePauseResume}
						disabled={!hasBalance}
						className="min-w-[120px]"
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

					{/* 重置下拉菜单 */}
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="outline" size="sm" className="min-w-[100px]">
								<RotateCcw className="mr-2 h-4 w-4" />
								系统重置
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end" className="w-[200px]">
							{resetButtons.map(
								({ key, label, color, icon: Icon, onClick }) => (
									<DropdownMenuItem
										key={key}
										onClick={onClick}
										className={`flex cursor-pointer items-center px-3 py-2 text-${color}-500 hover:text-${color}-600 hover:bg-${color}-50 focus:bg-${color}-50 transition-colors duration-200`}
									>
										<Icon className="mr-2 h-4 w-4" />
										{label}
									</DropdownMenuItem>
								),
							)}
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</div>

			{/* User Stats */}
			<UserStats />

			<Accordion type="single" collapsible>
				<AccordionItem value="item-1">
					<AccordionTrigger>系统配置</AccordionTrigger>
					<AccordionContent>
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
					</AccordionContent>
				</AccordionItem>
			</Accordion>

			{/* Task Queue */}
			<div className="flex-1 overflow-auto">
				<TaskQueue
					tasksList={tasksList}
					onTaskClick={handleTaskClick}
					queueStatus={queueStatus}
				/>
			</div>
		</div>
	);
}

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
import { useState } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import type { ThoughtNode } from "@/app/boss-mod/types";

const MODEL_OPTIONS = [
	{ value: "gpt-4", label: "GPT-4" },
	{ value: "doubao", label: "豆包" },
	{ value: "deepseek", label: "DeepSeek" },
] as const;

type ModelType = (typeof MODEL_OPTIONS)[number]["value"];

interface TaskStats {
	totalExecutions: number;
	remainingExecutions: number;
	completedTasks: number;
	pendingTasks: number;
}

// Mock 数据
const mockThoughts: ThoughtNode[] = [
	{
		id: "group-1",
		type: "task_group",
		content: "用户认证系统",
		timestamp: "2024-03-15 14:30",
		status: "approved",
		metadata: {
			estimatedTime: "5d",
			priority: 1,
		},
		children: [
			{
				id: "task-1",
				type: "task",
				content: "实现用户注册功能",
				timestamp: "2024-03-15 14:35",
				status: "approved",
				metadata: {
					estimatedTime: "2d",
					priority: 1,
				},
			},
			{
				id: "task-2",
				type: "task",
				content: "实现登录功能",
				timestamp: "2024-03-15 14:36",
				status: "approved",
				metadata: {
					estimatedTime: "1d",
					priority: 1,
				},
			},
			{
				id: "task-3",
				type: "task",
				content: "实现密码重置功能",
				timestamp: "2024-03-15 14:37",
				status: "pending",
				metadata: {
					estimatedTime: "1d",
					priority: 2,
				},
			},
		],
	},
	{
		id: "group-2",
		type: "task_group",
		content: "数据库设计",
		timestamp: "2024-03-15 15:00",
		status: "approved",
		metadata: {
			estimatedTime: "3d",
			priority: 1,
		},
		children: [
			{
				id: "task-4",
				type: "task",
				content: "设计用户表结构",
				timestamp: "2024-03-15 15:05",
				status: "approved",
				metadata: {
					estimatedTime: "1d",
					priority: 1,
				},
			},
			{
				id: "task-5",
				type: "task",
				content: "设计权限表结构",
				timestamp: "2024-03-15 15:06",
				status: "approved",
				metadata: {
					estimatedTime: "1d",
					priority: 1,
				},
			},
		],
	},
];

export function AgentControlPanel() {
	const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
	const [isPaused, setIsPaused] = useState(false);
	const [planningModel, setPlanningModel] = useState<ModelType>("gpt-4");
	const [memoryModel, setMemoryModel] = useState<ModelType>("gpt-4");
	const [actionModel, setActionModel] = useState<ModelType>("gpt-4");

	// Mock 数据
	const [thoughts] = useState<ThoughtNode[]>(mockThoughts);
	const [taskStats] = useState<TaskStats>({
		totalExecutions: 1000,
		remainingExecutions: 850,
		completedTasks: 15,
		pendingTasks: 5,
	});

	const handleTaskClick = (taskId: string) => {
		setSelectedTaskId(taskId);
	};

	const handleReset = () => {
		// TODO: 实现重置逻辑
	};

	const handlePauseResume = () => {
		setIsPaused(!isPaused);
		// TODO: 实现暂停/继续逻辑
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
					>
						{isPaused ? (
							<>
								<Play className="mr-2 h-4 w-4" />
								继续
							</>
						) : (
							<>
								<Pause className="mr-2 h-4 w-4" />
								暂停
							</>
						)}
					</Button>
					<Button variant="outline" size="sm" onClick={handleReset}>
						<RotateCcw className="mr-2 h-4 w-4" />
						重置
					</Button>
				</div>
			</div>

			{/* Task Stats */}
			<div className="space-y-2 border-t pt-4">
				<h3 className="font-medium">任务统计</h3>
				<div className="grid grid-cols-2 gap-2 text-sm">
					<div className="space-y-1">
						<p className="text-muted-foreground">可执行次数</p>
						<p className="font-medium">
							{taskStats.remainingExecutions}/{taskStats.totalExecutions}
						</p>
					</div>
					<div className="space-y-1">
						<p className="text-muted-foreground">任务完成</p>
						<p className="font-medium">
							{taskStats.completedTasks}/
							{taskStats.completedTasks + taskStats.pendingTasks}
						</p>
					</div>
				</div>
			</div>

			{/* Model Selection */}
			<div className="space-y-2 border-t pt-4">
				<h3 className="font-medium">模型选择</h3>
				<div className="space-y-2">
					<div className="flex items-center">
						<label className="w-20 text-sm text-muted-foreground">
							规划模型
						</label>
						<Select
							value={planningModel}
							onValueChange={(value) => setPlanningModel(value as ModelType)}
						>
							<SelectTrigger className="flex-1">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{MODEL_OPTIONS.map((option) => (
									<SelectItem key={option.value} value={option.value}>
										{option.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>

					<div className="flex items-center">
						<label className="w-20 text-sm text-muted-foreground">
							记忆模型
						</label>
						<Select
							value={memoryModel}
							onValueChange={(value) => setMemoryModel(value as ModelType)}
						>
							<SelectTrigger className="flex-1">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{MODEL_OPTIONS.map((option) => (
									<SelectItem key={option.value} value={option.value}>
										{option.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>

					<div className="flex items-center">
						<label className="w-20 text-sm text-muted-foreground">
							行动模型
						</label>
						<Select
							value={actionModel}
							onValueChange={(value) => setActionModel(value as ModelType)}
						>
							<SelectTrigger className="flex-1">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{MODEL_OPTIONS.map((option) => (
									<SelectItem key={option.value} value={option.value}>
										{option.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</div>
			</div>

			{/* System Status */}
			<SystemStatus />

			{/* Task Queue */}
			<div className="flex-1 overflow-auto">
				<TaskQueue thoughts={thoughts} onTaskClick={handleTaskClick} />
			</div>
		</div>
	);
}

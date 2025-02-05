"use client";

import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { useWorkspace } from "../../contexts/workspace";
import { useUserStore } from "@/app/store/user";
import { useConcurrencyStore } from "../../stores/concurrency";

export function SystemStatus() {
	const { state } = useWorkspace();
	const [stats, setStats] = useState({
		completed: 0,
		progress: 0,
	});

	const membershipLevel = useUserStore((state) => state.user.membership_level);
	const {
		maxConcurrency,
		currentConcurrency,
		setCurrentConcurrency,
		updateMaxConcurrency,
	} = useConcurrencyStore();

	// 更新最大并发数
	useEffect(() => {
		updateMaxConcurrency();
	}, [membershipLevel, updateMaxConcurrency]);

	// 计算任务统计
	useEffect(() => {
		if (state.thoughts) {
			const taskStats = calculateTaskStats(state.thoughts);
			setStats({
				completed: taskStats.completed,
				progress:
					taskStats.total > 0
						? Math.round((taskStats.completed / taskStats.total) * 100)
						: 0,
			});
		}
	}, [state.thoughts]);

	const handleConcurrencyChange = (value: string) => {
		const numValue = parseInt(value);
		if (!isNaN(numValue) && numValue >= 1 && numValue <= maxConcurrency) {
			setCurrentConcurrency(numValue);
		}
	};

	return (
		<div className="space-y-4 border-t pt-4">
			{/* 标题行包含并发设置 */}
			<div className="flex items-center justify-between">
				<h3 className="font-medium">系统状态</h3>
				<div className="flex items-center space-x-2">
					<label className="text-sm text-muted-foreground">最大并发数:</label>
					<Input
						type="number"
						value={currentConcurrency}
						onChange={(e) => handleConcurrencyChange(e.target.value)}
						disabled={maxConcurrency === 1}
						className="h-7 w-16"
						min={1}
						max={maxConcurrency}
					/>
					{/* {maxConcurrency === 1 && (
						<span className="ml-2 text-xs text-muted-foreground">
							升级会员可开启多任务并发
						</span>
					)} */}
				</div>
			</div>

			{/* 任务进度 */}
			<div className="space-y-2">
				<div className="flex items-center justify-between text-sm">
					<span className="text-muted-foreground">任务进度</span>
					<span className="font-medium">{stats.progress}%</span>
				</div>
				<Progress value={stats.progress} className="h-2" />
			</div>
		</div>
	);
}

function calculateTaskStats(thoughts: any[]) {
	let total = 0;
	let completed = 0;

	thoughts.forEach((thought) => {
		if (thought.type === "task_group" && thought.children) {
			thought.children.forEach((task: any) => {
				if (task.type === "task") {
					total++;
					if (task.status === "completed") {
						completed++;
					}
				}
			});
		}
	});

	return { total, completed };
}

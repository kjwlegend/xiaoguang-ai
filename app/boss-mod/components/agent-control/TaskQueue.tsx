"use client";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChevronRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import type { ThoughtNode } from "@/app/boss-mod/types";

interface TaskQueueProps {
	thoughts: ThoughtNode[];
	onTaskClick: (taskId: string) => void;
}

export function TaskQueue({ thoughts, onTaskClick }: TaskQueueProps) {
	// 过滤出包含已批准任务的任务组
	const taskGroupsWithApproved = thoughts.filter((thought) => {
		if (thought.type === "task_group" && thought.children) {
			// 检查是否有已批准的任务
			return thought.children.some(
				(task) => task.status === "approved" && task.type === "task",
			);
		}
		return false;
	});

	return (
		<div className="space-y-2">
			<h3 className="font-medium">任务队列</h3>
			<ScrollArea className="h-[400px]">
				<div className="space-y-4">
					{taskGroupsWithApproved.map((group) => (
						<TaskGroupNode
							key={group.id}
							group={group}
							onTaskClick={onTaskClick}
						/>
					))}
				</div>
			</ScrollArea>
		</div>
	);
}

interface TaskGroupNodeProps {
	group: ThoughtNode;
	onTaskClick: (taskId: string) => void;
}

function TaskGroupNode({ group, onTaskClick }: TaskGroupNodeProps) {
	const [isExpanded, setIsExpanded] = useState(true);

	// 只显示已批准且处于 pending 状态的任务
	const approvedPendingTasks = group.children?.filter(
		(task) => task.type === "task" && task.status === "approved",
	);

	if (!approvedPendingTasks?.length) return null;

	return (
		<div className="space-y-2">
			<div className="flex items-center space-x-2">
				<Button
					variant="ghost"
					size="sm"
					className="h-6 w-6 p-0"
					onClick={() => setIsExpanded(!isExpanded)}
				>
					{isExpanded ? (
						<ChevronDown className="h-4 w-4" />
					) : (
						<ChevronRight className="h-4 w-4" />
					)}
				</Button>
				<div className="flex flex-1 items-center justify-between">
					<div>
						<h4 className="text-sm font-medium">{group.content}</h4>
						{group.metadata?.estimatedTime && (
							<p className="text-xs text-muted-foreground">
								预计时间: {group.metadata.estimatedTime}
							</p>
						)}
					</div>
					<Badge variant="outline">{approvedPendingTasks.length} 个任务</Badge>
				</div>
			</div>

			{isExpanded && (
				<div className="ml-6 space-y-2">
					{approvedPendingTasks.map((task) => (
						<Card
							key={task.id}
							className="cursor-pointer p-3 hover:bg-accent"
							onClick={() => onTaskClick(task.id)}
						>
							<div className="space-y-1">
								<div className="flex items-start justify-between">
									<div>
										<p className="text-sm">{task.content}</p>
										{task.metadata && (
											<div className="flex space-x-2 text-xs text-muted-foreground">
												{task.metadata.estimatedTime && (
													<span>{task.metadata.estimatedTime}</span>
												)}
												{task.metadata.priority && (
													<span>P{task.metadata.priority}</span>
												)}
											</div>
										)}
									</div>
									<Badge
										variant="secondary"
										className={getStatusStyle(task.status)}
									>
										{getStatusLabel(task.status)}
									</Badge>
								</div>
							</div>
						</Card>
					))}
				</div>
			)}
		</div>
	);
}

function getStatusLabel(status: string | undefined) {
	const labels: Record<string, string> = {
		pending: "待执行",
		approved: "已批准",
		rejected: "已拒绝",
		completed: "已完成",
		failed: "失败",
		processing: "执行中",
	};
	return labels[status || "pending"] || status;
}

function getStatusStyle(status: string | undefined) {
	const styles: Record<string, string> = {
		pending: "bg-yellow-100 text-yellow-800",
		approved: "bg-blue-100 text-blue-800",
		rejected: "bg-red-100 text-red-800",
		completed: "bg-green-100 text-green-800",
		failed: "bg-red-100 text-red-800",
		processing: "bg-purple-100 text-purple-800 animate-pulse",
	};
	return styles[status || "pending"] || "";
}

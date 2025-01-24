"use client";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Pause, Play, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Task } from "../../services/tasks/types";
import { getStatusStyle, getStatusLabel } from "@/app/boss-mod/utils/common";

interface TaskQueueProps {
	tasksList: Task[];
	onTaskClick: (taskId: string) => void;
	queueStatus: "idle" | "processing" | "paused";
}

const queueStatusConfig = {
	idle: {
		label: "空闲",
		icon: Play,
		className: "bg-gray-100 text-gray-600 border-gray-200",
	},
	processing: {
		label: "进行中",
		icon: Loader2,
		className: "bg-green-50 text-green-600 border-green-200",
	},
	paused: {
		label: "已暂停",
		icon: Pause,
		className: "bg-yellow-50 text-yellow-600 border-yellow-200",
	},
} as const;

export function TaskQueue({
	tasksList,
	onTaskClick,
	queueStatus,
}: TaskQueueProps) {
	const readyTasks = tasksList.filter(
		(task) =>
			task.status !== "created" &&
			task.status !== "completed" &&
			task.status !== "rejected",
	);

	const StatusIcon = queueStatusConfig[queueStatus].icon;

	return (
		<div className="space-y-2">
			<div className="flex items-center justify-between">
				<h3 className="font-medium">任务队列</h3>
				<div
					className={`flex items-center gap-2 rounded-md px-2 py-1 ${queueStatusConfig[queueStatus].className} `}
				>
					<StatusIcon
						className={`h-4 w-4 ${queueStatus === "processing" ? "animate-spin" : ""}`}
					/>
					<span className="text-sm font-medium">
						{queueStatusConfig[queueStatus].label}
					</span>
				</div>
			</div>

			<ScrollArea className="h-[400px]">
				<div className="space-y-4">
					{readyTasks.map((task) => (
						<Card
							key={task.id}
							className="cursor-pointer p-3 hover:bg-accent"
							onClick={() => onTaskClick(task.id)}
						>
							<div className="flex items-start justify-between">
								<div>
									<p className="text-sm font-medium">{task.title}</p>
									{task.metadata && (
										<div className="flex space-x-2 text-xs text-muted-foreground">
											{task.metadata.executionTime && (
												<span>{task.metadata.executionTime}</span>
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
						</Card>
					))}
				</div>
			</ScrollArea>
		</div>
	);
}

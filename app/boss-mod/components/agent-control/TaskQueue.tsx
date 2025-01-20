"use client";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChevronRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Task } from "../../services/tasks/types";
import { getStatusStyle, getStatusLabel } from "@/app/boss-mod/utils/common";
interface TaskQueueProps {
	tasksList: Task[];
	onTaskClick: (taskId: string) => void;
}

export function TaskQueue({ tasksList, onTaskClick }: TaskQueueProps) {
	const readyTasks = tasksList.filter(
		(task) =>
			task.status !== "created" &&
			task.status !== "completed" &&
			task.status !== "rejected",
	);

	console.log("readyTasks", readyTasks);
	return (
		<div className="space-y-2">
			<h3 className="font-medium">任务队列</h3>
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

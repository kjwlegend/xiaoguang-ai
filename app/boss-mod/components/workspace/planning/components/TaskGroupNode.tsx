import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type {
	PlanningTask,
	TaskGroup,
} from "@/app/boss-mod/services/planning/types";
import { getStatusStyle, getStatusLabel } from "@/app/boss-mod/utils/common";

interface TaskGroupNodeProps {
	group: TaskGroup;
	onApproveTask: (taskId: string) => void;
	onRejectTask: (taskId: string) => void;
	level?: number;
}

function TaskNode({
	task,
	onApprove,
	onReject,
}: {
	task: PlanningTask;
	onApprove: (id: string) => void;
	onReject: (id: string) => void;
}) {
	return (
		<Card className="ml-6 mt-2 p-4">
			<div className="space-y-2">
				<div className="flex items-start justify-between">
					<div className="space-y-1">
						<div className="flex items-center space-x-2">
							<span className="text-xs text-muted-foreground">
								{new Date(
									task.metadata?.createdAt || Date.now(),
								).toLocaleString()}
							</span>
							<span className="text-xs text-green-600">任务</span>
							<span className="text-xs text-muted-foreground">
								ID: {task.id}
							</span>
							{task.status && (
								<span className={`text-xs ${getStatusStyle(task.status)}`}>
									{getStatusLabel(task.status)}
								</span>
							)}
						</div>
						<p className="text-sm">{task.title}</p>
						{task.dependencies?.length > 0 && (
							<div className="space-x-4 text-xs text-muted-foreground">
								<span>依赖: {task.dependencies.join(", ")}</span>
							</div>
						)}
					</div>
					{task.status === "created" && (
						<div className="flex space-x-2">
							<Button
								size="sm"
								variant="outline"
								onClick={() => onApprove(task.id)}
							>
								批准任务
							</Button>
							<Button
								size="sm"
								variant="outline"
								onClick={() => onReject(task.id)}
							>
								拒绝
							</Button>
						</div>
					)}
				</div>
			</div>
		</Card>
	);
}

export function TaskGroupNode({
	group,
	onApproveTask,
	onRejectTask,
	level = 0,
}: TaskGroupNodeProps) {
	return (
		<div className="space-y-2" style={{ marginLeft: `${level * 20}px` }}>
			<Card className="p-4">
				<div className="space-y-2">
					<div className="flex items-start justify-between">
						<div className="space-y-1">
							<div className="flex items-center space-x-2">
								<span className="text-xs text-yellow-600">任务组</span>
								<span className="text-xs text-muted-foreground">
									ID: {group.id}
								</span>
							</div>
							<p className="text-sm font-medium">{group.title}</p>
						</div>
					</div>
				</div>
			</Card>

			{group.tasks?.map((task) => (
				<TaskNode
					key={task.id}
					task={task}
					onApprove={onApproveTask}
					onReject={onRejectTask}
				/>
			))}
		</div>
	);
}

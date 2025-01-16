import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { ThoughtNode as ThoughtNodeType } from "@/app/boss-mod/types";
import { getStatusStyle, getStatusLabel } from "@/app/boss-mod/utils/common";

interface ThoughtNodeProps {
	thought: ThoughtNodeType;
	onApprove: (id: string) => void;
	onReject: (id: string) => void;
	level: number;
}

export function ThoughtNode({
	thought,
	onApprove,
	onReject,
	level,
}: ThoughtNodeProps) {
	return (
		<div className="space-y-2" style={{ marginLeft: `${level * 20}px` }}>
			<Card className="p-4">
				<div className="space-y-2">
					<div className="flex items-start justify-between">
						<div className="space-y-1">
							<div className="flex items-center space-x-2">
								<span className="text-xs text-muted-foreground">
									{thought.timestamp}
								</span>
								<span className={`text-xs ${getTypeStyle(thought.type)}`}>
									{getTypeLabel(thought.type)}
								</span>
								<span className="text-xs text-muted-foreground">
									ID: {thought.id}
								</span>
								{thought.status && (
									<span className={`text-xs ${getStatusStyle(thought.status)}`}>
										{getStatusLabel(thought.status)}
									</span>
								)}
							</div>
							<p className="text-sm">{thought.content}</p>
							{thought.dependencies && thought.dependencies.length > 0 && (
								<div className="space-x-4 text-xs text-muted-foreground">
									<span>依赖: {thought.dependencies.join(", ")}</span>
								</div>
							)}
						</div>
						{thought.type === "task" && thought.status === "pending" && (
							<div className="flex space-x-2">
								<Button
									size="sm"
									variant="outline"
									onClick={() => onApprove(thought.id)}
								>
									批准任务
								</Button>
								<Button
									size="sm"
									variant="outline"
									onClick={() => onReject(thought.id)}
								>
									拒绝
								</Button>
							</div>
						)}
					</div>
				</div>
			</Card>
			{thought.children && (
				<div className="ml-4 space-y-2">
					{thought.children.map((child) => (
						<ThoughtNode
							key={child.id}
							thought={child}
							onApprove={onApprove}
							onReject={onReject}
							level={level + 1}
						/>
					))}
				</div>
			)}
		</div>
	);
}

function getTypeStyle(type: ThoughtNodeType["type"]) {
	const styles = {
		task: "text-green-600",
		task_group: "text-yellow-600",
	};
	return styles[type];
}

function getTypeLabel(type: ThoughtNodeType["type"]) {
	const labels = {
		task: "任务",
		task_group: "任务组",
	};
	return labels[type];
}

"use client";

import { useState, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Play, StopCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useWorkspace } from "../../contexts/workspace";
import { PlanningService } from "../../services/planning";
import { memoryService } from "../../services/memory";
import type {
	BaseTask,
	TaskStatus,
	PlanningResult,
	TaskPriority,
	TaskType,
} from "../../types";
import { generateId, validateStatusTransition } from "../../utils/common";
import { workspaceManager } from "../../services/workspace/manager";
import { useServices } from "../../contexts/service-context";
import { ThoughtNode } from "../../types";
import { getStatusStyle, getStatusLabel } from "../../utils/common";
// 定义组件内部使用的类型

interface ThinkingSession {
	id: string;
	goal: string;
	status: "thinking" | "paused" | "completed";
	thoughts: ThoughtNode[];
	taskSummary: string;
}

export function PlanningView() {
	const [isThinking, setIsThinking] = useState(false);
	const [currentPrompt, setCurrentPrompt] = useState("");
	const [lastGoal, setLastGoal] = useState("");
	const [session, setSession] = useState<ThinkingSession | null>(null);
	const { toast } = useToast();
	const { state, updateState, saveFile } = useWorkspace();

	const { services } = useServices();
	const { planningService } = services;

	// 从 workspace 加载状态
	useEffect(() => {
		if (state.thoughts.length > 0) {
			console.log(
				"[PlanningView] Restoring state from workspace, thoughts:",
				state.thoughts,
			);

			// 重建会话状态
			const restoredSession: ThinkingSession = {
				id: `session-${Date.now()}`,
				goal: state.goal,
				status: "completed" as const,
				thoughts: state.thoughts,
				taskSummary: state.taskSummary,
			};
			setSession(restoredSession);
			setLastGoal(restoredSession.goal);

			// 重要：将任务重新注册到 PlanningService
			const plan = convertThoughtsToPlan(state.thoughts);
			console.log("[PlanningView] Converted thoughts to plan:", plan);

			try {
				// 先清理现有状态
				planningService.clear();
				console.log("[PlanningView] Cleared existing state");

				// 恢复计划
				planningService.restorePlan(plan);
				console.log("[PlanningView] Plan restored successfully");

				// 验证任务是否正确注册
				const tasks = planningService.getAllTasks();
				console.log("[PlanningView] Verified restored tasks:", tasks);

				// 设置当前提示为上一次的目标
				setCurrentPrompt(restoredSession.goal);
			} catch (error) {
				console.log("[PlanningView] Failed to restore plan:", error);
				toast({
					title: "状态恢复失败",
					description: "无法恢复任务状态",
					variant: "destructive",
				});
			}
		}
	}, [state.thoughts]);

	// 监听计划状态变化
	useEffect(() => {
		const handlePlanCompleted = (plan: PlanningResult) => {
			toast({
				title: "计划完成",
				description: "所有任务已完成",
			});
			setIsThinking(false);
		};

		planningService.on("planCompleted", handlePlanCompleted);
		return () => {
			planningService.off("planCompleted", handlePlanCompleted);
		};
	}, [planningService, toast]);

	// 监听 workspace 清理事件
	useEffect(() => {
		const handleWorkspaceCleared = () => {
			console.log("[PlanningView] Workspace cleared, resetting view state");
			setSession(null);
			setCurrentPrompt("");
			setIsThinking(false);
		};

		workspaceManager.on("cleared", handleWorkspaceCleared);
		return () => {
			workspaceManager.off("cleared", handleWorkspaceCleared);
		};
	}, []);

	const startThinking = async () => {
		if (!currentPrompt) return;

		try {
			setIsThinking(true);
			setLastGoal(currentPrompt);

			await updateState({
				status: "thinking" as const,
				goal: currentPrompt,
				thoughts: [],
				memories: [],
				actions: [],
			});

			const newSession: ThinkingSession = {
				id: `session-${Date.now()}`,
				goal: currentPrompt,
				status: "thinking" as const,
				thoughts: [],
				taskSummary: "",
			};
			setSession(newSession);

			const plan = await planningService.createPlan({
				goal: currentPrompt,
				model: "gpt-4o",
				projectId: state.projectId,
				constraints: {
					language: "zh",
				},
			});

			const taskSummary = plan.taskSummary;

			const thoughts = convertPlanToThoughts(plan);

			const updatedSession: ThinkingSession = {
				...newSession,
				thoughts,
				status: "completed" as const,
				goal: currentPrompt,
				taskSummary,
			};

			setSession(updatedSession);

			await updateState({
				thoughts,
				status: "completed" as const,
				goal: currentPrompt,
			});

			setCurrentPrompt("");
		} catch (error) {
			console.error("Planning failed:", error);
			toast({
				title: "规划失败",
				description: error instanceof Error ? error.message : "未知错误",
				variant: "destructive",
			});
		} finally {
			setIsThinking(false);
		}
	};

	// 处理任务批准
	const handleApproveTask = async (taskId: string) => {
		try {
			console.log("[PlanningView] Approving task:", taskId);

			// 辅助函数：在思维树中查找指定任务及其所属任务组
			// 返回元组 [任务节点, 任务组节点]
			const findTaskAndGroup = (
				thoughts: ThoughtNode[],
			): [ThoughtNode | null, ThoughtNode | null] => {
				// 遍历所有思维节点，查找任务组

				for (const group of thoughts) {
					if (group.type === "task_group") {
						// 在任务组的子节点中查找目标任务
						const task = group.children?.find((child) => child.id === taskId);
						if (task) {
							console.log("[PlanningView] Found task:", task);
							return [task, group];
						}
					}
				}
				return [null, null];
			};

			// 在当前会话的思维树中查找任务和任务组
			const [task, taskGroup] = session?.thoughts
				? findTaskAndGroup(session.thoughts)
				: [null, null];
			// 如果未找到任务或任务组，终止操作
			if (!task || !taskGroup) {
				return;
			}

			// 获取任务的依赖项
			const dependencies = task.dependencies || [];
			console.log("[PlanningView] Task dependencies:", dependencies);

			// 检查是否存在未批准的依赖任务
			const unApprovedDeps = dependencies.filter(
				(depId) => !planningService.isTaskApproved(depId),
			);
			console.log(
				"[PlanningView] Unapproved dependencies:",
				unApprovedDeps,
				unApprovedDeps.map((item) => item),
			);

			// 如果存在未批准的依赖任务，显示提示并终止操作
			if (unApprovedDeps.length > 0) {
				toast({
					title: "依赖任务未批准",
					description: `请先批准依赖任务: ${unApprovedDeps.join(", ")}`,
					variant: "destructive",
				});
				return;
			}

			// 通过规划服务批准任务
			await planningService.approveTask(taskId);

			// 更新会话状态
			setSession((prev) => {
				if (!prev) return null;

				// 辅助函数：递归更新思维树中的任务状态
				const updateThoughts = (thoughts: ThoughtNode[]): ThoughtNode[] => {
					return thoughts.map((thought) => {
						if (thought.id === taskGroup.id) {
							// 更新任务组中的目标任务状态
							const updatedChildren =
								thought.children?.map((child) =>
									child.id === taskId
										? { ...child, status: "approved" as const }
										: child,
								) || [];

							// 如果任务组中有任何已批准的任务，将任务组标记为已批准
							const hasApprovedChild = updatedChildren.some(
								(child) => child.status === "approved",
							);

							return {
								...thought,
								status: hasApprovedChild ? "approved" : thought.status,
								children: updatedChildren,
							};
						}
						return thought;
					});
				};

				// 更新思维树
				const updatedThoughts = updateThoughts(prev.thoughts);

				// 将更新后的状态同步到工作区
				updateState({ thoughts: updatedThoughts }).catch((error) => {
					console.error("[PlanningView] Failed to sync with workspace:", error);
				});
				return {
					...prev,
					thoughts: updatedThoughts,
				};
			});

			// 显示成功提示
			toast({
				description: "任务已批准",
			});
		} catch (error) {
			// 错误处理
			console.error("[PlanningView] Failed to approve task:", error);
			toast({
				title: "任务批准失败",
				description: error instanceof Error ? error.message : "未知错误",
				variant: "destructive",
			});
		}
	};
	const rejectTask = async (taskId: string) => {
		try {
			if (taskId.startsWith("TG-")) {
				toast({
					title: "无法直接拒绝任务组",
					description: "请逐个处理具体任务",
					variant: "destructive",
				});
				return;
			}

			const dependentTasks = planningService["findDependentTasks"](taskId);

			await planningService.rejectTask(taskId);

			setSession((prev) => {
				if (!prev) return prev;

				const updateThoughts = (thoughts: ThoughtNode[]): ThoughtNode[] => {
					return thoughts.map((thought) => {
						if (thought.type === "task_group") {
							const updatedChildren =
								thought.children?.map((child) =>
									child.id === taskId
										? { ...child, status: "rejected" as const }
										: child,
								) || [];

							// 只有当所有子任务都被拒绝时，才将任务组标记为rejected
							const allChildrenRejected = updatedChildren.every(
								(child) => child.status === "rejected",
							);

							return {
								...thought,
								status: allChildrenRejected ? "rejected" : thought.status,
								children: updatedChildren,
							};
						}
						return thought;
					});
				};

				const updatedThoughts = updateThoughts(prev.thoughts);

				// 同步到 workspace
				updateState({ thoughts: updatedThoughts }).catch((error) => {
					console.error("[PlanningView] Failed to sync with workspace:", error);
				});

				return {
					...prev,
					thoughts: updatedThoughts,
				};
			});

			toast({
				description:
					dependentTasks.length > 0
						? `已拒绝任务及其 ${dependentTasks.length} 个依赖任务`
						: "任务已拒绝",
			});
		} catch (error) {
			console.error("[PlanningView] Task rejection failed:", error);
			toast({
				title: "拒绝失败",
				description: error instanceof Error ? error.message : "未知错误",
				variant: "destructive",
			});
		}
	};

	// 更新任务状态（包括任务组和级联更新）
	const updateTaskStatus = (
		thoughts: ThoughtNode[],
		taskId: string,
		status: "approved" | "rejected",
	): ThoughtNode[] => {
		return thoughts.map((thought) => {
			if (thought.id === taskId) {
				// 如果是任务组，更新所有子任务
				if (thought.type === "task_group") {
					return {
						...thought,
						status,
						children: thought.children?.map((child) => ({
							...child,
							status,
						})),
					};
				}
				// 单个任务
				return { ...thought, status };
			}

			// 递归处理子任务
			if (thought.children) {
				const updatedChildren = updateTaskStatus(
					thought.children,
					taskId,
					status,
				);
				// 如果所有子任务状态一致，更新任务组状态
				if (
					thought.type === "task_group" &&
					updatedChildren.every((c) => c.status === status)
				) {
					return {
						...thought,
						status,
						children: updatedChildren,
					};
				}
				return {
					...thought,
					children: updatedChildren,
				};
			}

			return thought;
		});
	};

	// 将 PlanningResult 转换 ThoughtNode[]
	const convertPlanToThoughts = (plan: PlanningResult): ThoughtNode[] => {
		console.log("[PlanningView] Converting plan to thoughts:", plan);

		return plan.taskGroups.map((group) => ({
			id: `${group.id}`,
			type: "task_group",
			title: group.title,
			description: group.title,
			content: group.title,
			timestamp: new Date().toLocaleTimeString(),
			status: "pending",
			dependencies: [],
			metadata: {
				dependencies: [],
			},
			children: group.tasks.map((task) => ({
				id: `${task.id}`,
				type: "task",
				title: task.title,
				description: task.title,
				content: task.title,
				timestamp: new Date().toLocaleTimeString(),
				status: "pending",
				dependencies: task.dependencies.map((depId) => `${depId}`),
				metadata: {
					dependencies: task.dependencies.map((depId) => `${depId}`),
				},
			})),
		}));
	};

	// 将 ThoughtNode[] 转换回 PlanningResult
	const convertThoughtsToPlan = (thoughts: ThoughtNode[]): PlanningResult => {
		console.log(
			"[PlanningView] Converting thoughts to plan, thoughts:",
			thoughts,
		);

		// 找到所有任务组节点
		const taskGroups = thoughts.filter(
			(t): t is ThoughtNode & { type: "task_group" } => t.type === "task_group",
		);

		console.log("[PlanningView] Found task groups:", taskGroups);

		// 创建计划结果
		const plan: PlanningResult = {
			taskGroups: taskGroups.map((group) => ({
				id: group.id,
				title: group.content,
				tasks: (
					group.children?.filter(
						(t): t is ThoughtNode & { type: "task" } => t.type === "task",
					) || []
				).map((task) => ({
					id: task.id,
					groupId: group.id,
					title: task.content,
					description: task.content,
					type: "task" as const,
					status: task.status || "pending",
					dependencies: task.metadata?.dependencies || [],
					metadata: {
						parentId: group.id,
						dependencies: task.metadata?.dependencies || [],
					},
				})),
			})),
			metadata: {},
			taskSummary: "",
		};

		console.log("[PlanningView] Converted plan:", plan);
		return plan;
	};

	return (
		<div className="flex h-full flex-col">
			{/* Session Info */}
			{session && (
				<div className="border-b bg-muted/50 px-4 py-2">
					<div className="flex items-center justify-between">
						<div>
							<div className="text-sm font-medium">
								当前目标: {session.goal}
							</div>
							<div className="text-xs text-muted-foreground">
								状态:{" "}
								{session.status === "thinking"
									? "思考中"
									: session.status === "completed"
										? "已完成"
										: "已暂停"}
							</div>
						</div>
					</div>
				</div>
			)}

			{/* Control Panel */}
			<div className="space-y-4 border-b p-4">
				<div className="flex items-center justify-between">
					<Button
						variant={isThinking ? "destructive" : "default"}
						onClick={() =>
							isThinking ? setIsThinking(false) : startThinking()
						}
					>
						{isThinking ? (
							<>
								<StopCircle className="mr-2 h-4 w-4" />
								停止思考
							</>
						) : (
							<>
								<Play className="mr-2 h-4 w-4" />
								开始思考
							</>
						)}
					</Button>
				</div>

				<Textarea
					placeholder="输入目标或提示..."
					value={currentPrompt}
					onChange={(e) => setCurrentPrompt(e.target.value)}
					className="min-h-[100px]"
					disabled={isThinking}
				/>
			</div>

			{/* Thought Stream */}
			<ScrollArea className="flex-1 p-4">
				<div className="space-y-4">
					{session?.thoughts.map((thought) => (
						<ThoughtNode
							key={thought.id}
							thought={thought}
							onApprove={handleApproveTask}
							onReject={rejectTask}
							level={0}
						/>
					))}
					{isThinking && <ThinkingIndicator />}
				</div>
			</ScrollArea>
		</div>
	);
}

// 思考节点组件
interface ThoughtNodeProps {
	thought: ThoughtNode;
	onApprove: (taskId: string) => void;
	onReject: (taskId: string) => void;
	level: number;
}
function ThoughtNode({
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
							<div className="space-x-4 text-xs text-muted-foreground">
								{thought.dependencies && thought.dependencies.length > 0 && (
									<span>依赖: {thought.dependencies.join(", ")}</span>
								)}
							</div>
						</div>
						{/* 只对任务类型显示操作按钮 */}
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

function ThinkingIndicator() {
	return (
		<div className="flex animate-pulse items-center space-x-2 text-muted-foreground">
			<div className="h-2 w-2 rounded-full bg-current" />
			<div className="animation-delay-200 h-2 w-2 rounded-full bg-current" />
			<div className="animation-delay-400 h-2 w-2 rounded-full bg-current" />
			<span className="text-sm">思考中...</span>
		</div>
	);
}

function getTypeStyle(type: ThoughtNode["type"]) {
	const styles: Record<ThoughtNode["type"], string> = {
		task: "text-green-600",
		task_group: "text-yellow-600",
	};
	return styles[type];
}

function getTypeLabel(type: ThoughtNode["type"]) {
	const labels: Record<ThoughtNode["type"], string> = {
		task: "任务",
		task_group: "任务组",
	};
	return labels[type];
}

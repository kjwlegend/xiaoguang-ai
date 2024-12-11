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
import type { ThoughtNode, ThinkingSession } from "../../types";
import type { PlanningResult } from "../../services/planning/types";
import { workspaceManager } from "../../services/workspace/manager";

export function PlanningView() {
	const [isThinking, setIsThinking] = useState(false);
	const [currentPrompt, setCurrentPrompt] = useState("");
	const [session, setSession] = useState<ThinkingSession | null>(null);
	const { toast } = useToast();
	const { state, updateState, saveFile } = useWorkspace();
	const [planningService] = useState(() => new PlanningService(memoryService));

	// 从 workspace 加载状态
	useEffect(() => {
		if (state.thoughts.length > 0) {
			console.log("[PlanningView] Restoring state from workspace");

			// 重建会话状态
			const restoredSession: ThinkingSession = {
				id: `session-${Date.now()}`,
				goal: state.thoughts[0]?.content || "已加载的规划",
				status: "completed" as const,
				thoughts: state.thoughts,
			};
			setSession(restoredSession);

			// 重要：将任务重新注册到 PlanningService
			const plan = convertThoughtsToPlan(state.thoughts);
			console.log("[PlanningView] Converted thoughts to plan:", plan);

			try {
				// 先清理现有状态
				planningService.clear();
				// 恢复计划
				planningService.restorePlan(plan);
				console.log("[PlanningView] Plan restored successfully");

				// 设置当前提示为上一次的目标
				setCurrentPrompt(restoredSession.goal);
			} catch (error) {
				console.error("[PlanningView] Failed to restore plan:", error);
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
		if (!currentPrompt) {
			toast({
				title: "请输入目标",
				description: "在开始思考之前，请先输入目标或提示",
				variant: "destructive",
			});
			return;
		}

		try {
			setIsThinking(true);

			// 清除旧状态
			await updateState({
				thoughts: [],
				memories: [],
				actions: [],
			});

			// 创建新的会话
			const newSession: ThinkingSession = {
				id: `session-${Date.now()}`,
				goal: currentPrompt,
				status: "thinking" as const,
				thoughts: [],
			};
			setSession(newSession);

			// 使用 PlanningService 生成计划
			const plan = await planningService.createPlan({
				goal: currentPrompt,
				model: "gpt-4o",
				constraints: {
					maxTasks: 10,
					priority: 2,
				},
			});

			// 将计划转换为思考节点
			const thoughts = convertPlanToThoughts(plan);

			// 更新会话和工作区状态
			const updatedSession: ThinkingSession = {
				...newSession,
				thoughts,
				status: "completed" as const,
			};

			setSession(updatedSession);

			// 同步到 workspace
			await updateState({
				thoughts,
			});

			// 生成并保存计划文档
			const planDoc = generatePlanningDoc(updatedSession);
			await saveFile(`plans/${updatedSession.id}.md`, planDoc);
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

	const approveTask = async (taskId: string) => {
		try {
			console.log(`[PlanningView] Attempting to approve task: ${taskId}`);

			// 检查是否是任务组
			if (taskId.startsWith("TG-")) {
				console.log("[PlanningView] Cannot approve task group");
				toast({
					title: "无法批准任务组",
					description: "只能批准具体任务",
					variant: "destructive",
				});
				return;
			}

			// 移除前缀再传递给 PlanningService
			const normalizedTaskId = taskId.replace(/^T-/, "");
			console.log(`[PlanningView] Normalized task ID: ${normalizedTaskId}`);

			await planningService.approveTask(normalizedTaskId);

			// 更新任务状态
			setSession((prev) => {
				if (!prev) {
					console.log("[PlanningView] No active session");
					return prev;
				}

				console.log("[PlanningView] Updating session with approved task");
				const updatedThoughts = updateTaskStatus(
					prev.thoughts,
					taskId,
					"approved",
				);

				// 同步到 workspace
				updateState({
					thoughts: updatedThoughts,
				}).catch((error) => {
					console.error("[PlanningView] Failed to sync with workspace:", error);
				});

				return {
					...prev,
					thoughts: updatedThoughts,
				};
			});

			toast({
				description: "任务已批准",
			});
		} catch (error) {
			console.error("[PlanningView] Task approval failed:", error);
			toast({
				title: "批准失败",
				description: error instanceof Error ? error.message : "未知错误",
				variant: "destructive",
			});
		}
	};

	const rejectTask = async (taskId: string) => {
		try {
			// 检查是否是任务组
			if (taskId.startsWith("TG-")) {
				toast({
					title: "无法拒绝任务组",
					description: "只能拒绝具体任务",
					variant: "destructive",
				});
				return;
			}

			const normalizedTaskId = taskId.replace(/^T-/, "");

			// 查找依赖任务
			const dependentTasks =
				planningService["findDependentTasks"](normalizedTaskId);

			// 如果有依赖任务，显示警告
			if (dependentTasks.length > 0) {
				toast({
					title: "级联拒绝提醒",
					description: `此任务有 ${dependentTasks.length} 个依赖任务，拒绝此任务将同时拒绝所有依赖任务。`,
					variant: "warning",
				});
			}

			await planningService.rejectTask(normalizedTaskId);

			setSession((prev) => {
				if (!prev) return prev;
				const updatedThoughts = updateTaskStatus(
					prev.thoughts,
					taskId,
					"rejected",
				);

				// 同步到 workspace
				updateState({
					thoughts: updatedThoughts,
				}).catch((error) => {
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

		return plan.taskGroups.map((group) => {
			const groupId = `TG-${group.id}`; // 添加前缀以区分任务组
			console.log(`[PlanningView] Creating task group node: ${groupId}`);

			return {
				id: groupId,
				type: "task_group",
				content: group.title,
				timestamp: new Date().toLocaleTimeString(),
				status: "pending",
				metadata: {
					priority: group.priority,
					dependencies: [],
				},
				children: group.tasks.map((task) => {
					const taskId = `T-${task.id}`; // 添加前缀以区分任务
					console.log(`[PlanningView] Creating task node: ${taskId}`);

					return {
						id: taskId,
						type: "task",
						content: task.title,
						timestamp: new Date().toLocaleTimeString(),
						status: "pending",
						metadata: {
							priority: task.priority,
							dependencies: task.dependencies.map((depId) => `T-${depId}`), // 更新依赖的ID
						},
					};
				}),
			};
		});
	};

	// 生成规划文档
	const generatePlanningDoc = (session: ThinkingSession): string => {
		return `# ${session.goal}

## 规划时间
${new Date().toLocaleString()}

## 任务解
${session.thoughts
	.filter((t) => t.type === "task_group")
	.map(
		(group) => `
### ${group.content}
${group.children
	?.map(
		(task) => `
- ${task.content}
  - 优先级: P${task.metadata?.priority}
  - 状态: ${task.status}
  ${task.metadata?.dependencies?.length ? `- 依赖: ${task.metadata.dependencies.join(", ")}` : ""}
`,
	)
	.join("")}
`,
	)
	.join("\n")}

## 分析
${session.thoughts
	.filter((t) => t.type === "thought")
	.map((t) => `- ${t.content}`)
	.join("\n")}
`;
	};

	// 将 ThoughtNode[] 转换回 PlanningResult
	const convertThoughtsToPlan = (thoughts: ThoughtNode[]): PlanningResult => {
		console.log("[PlanningView] Converting thoughts to plan:", thoughts);

		const taskGroups = thoughts
			.filter(
				(t): t is ThoughtNode & { type: "task_group" } =>
					t.type === "task_group",
			)
			.map((group) => {
				const groupId = group.id.replace("TG-", "");
				console.log(
					`[PlanningView] Converting group: ${group.id} -> ${groupId}`,
				);

				return {
					id: groupId,
					title: group.content,
					description: group.content,
					status: group.status || "pending",
					priority: group.metadata?.priority || 1,
					tasks: (group.children || [])
						.filter(
							(t): t is ThoughtNode & { type: "task" } => t.type === "task",
						)
						.map((task) => {
							const taskId = task.id.replace("T-", "");
							console.log(
								`[PlanningView] Converting task: ${task.id} -> ${taskId}`,
							);

							return {
								id: taskId,
								groupId,
								title: task.content,
								description: task.content,
								status: task.status || "pending",
								priority: task.metadata?.priority || 1,
								dependencies: (
									(task.metadata?.dependencies as string[]) || []
								).map((depId) => depId.replace("T-", "")),
							};
						}),
				};
			});

		return {
			taskGroups,
			analysis: {
				complexity: calculateComplexity(taskGroups),
				dependencies: extractDependencies(taskGroups),
			},
			metadata: {
				modelUsed: "restored",
				timestamp: new Date().toISOString(),
				planningDuration: 0,
			},
		};
	};

	// 注册任务到 PlanningService
	const registerTasksToPlanningService = (plan: PlanningResult) => {
		try {
			console.log("[PlanningView] Registering tasks to PlanningService:", plan);

			// 清理所有任务并恢复计划
			planningService.clear();
			planningService.restorePlan(plan);

			console.log("[PlanningView] Tasks registration completed");
		} catch (error) {
			console.error("[PlanningView] Failed to register tasks:", error);
			toast({
				title: "任务恢复失败",
				description: "无法恢复任务状态",
				variant: "destructive",
			});
		}
	};

	// 辅助函数：计算复杂度
	const calculateComplexity = (
		taskGroups: PlanningResult["taskGroups"],
	): number => {
		const taskCount = taskGroups.reduce(
			(count, group) => count + group.tasks.length,
			0,
		);
		const dependencyCount = taskGroups.reduce((count, group) => {
			return (
				count +
				group.tasks.reduce(
					(taskCount, task) => taskCount + task.dependencies.length,
					0,
				)
			);
		}, 0);
		return Math.min(10, taskCount * 0.4 + dependencyCount * 0.6);
	};

	// 辅助函数提取依赖关系
	const extractDependencies = (taskGroups: PlanningResult["taskGroups"]) => {
		const dependencies: Array<{
			source: string;
			target: string;
			type: "blocking" | "optional" | "parallel";
		}> = [];

		taskGroups.forEach((group) => {
			group.tasks.forEach((task) => {
				task.dependencies.forEach((depId) => {
					dependencies.push({
						source: depId,
						target: task.id,
						type: "blocking",
					});
				});
			});
		});

		return dependencies;
	};

	return (
		<div className="flex h-full flex-col">
			{/* Control Panel */}
			<div className="space-y-4 border-b p-4">
				<div className="flex items-center justify-between">
					<Button
						variant={isThinking ? "destructive" : "default"}
						onClick={() =>
							isThinking ? setIsThinking(false) : startThinking()
						}
						disabled={!currentPrompt || session?.status === "completed"}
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
							onApprove={approveTask}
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
	// 对子任务进行排序（P1最高）
	const sortedChildren = thought.children
		? [...thought.children].sort(
				(a, b) => (a.metadata?.priority || 5) - (b.metadata?.priority || 5),
			)
		: undefined;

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
								{thought.metadata?.priority && (
									<span>优先级: P{thought.metadata.priority}</span>
								)}
								{thought.metadata?.dependencies &&
									thought.metadata.dependencies.length > 0 && (
										<span>
											依赖: {thought.metadata.dependencies.join(", ")}
										</span>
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
			{sortedChildren && (
				<div className="ml-4 space-y-2">
					{sortedChildren.map((child) => (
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
		thought: "text-blue-600",
		task: "text-green-600",
		task_group: "text-yellow-600",
	};
	return styles[type];
}

function getTypeLabel(type: ThoughtNode["type"]) {
	const labels: Record<ThoughtNode["type"], string> = {
		thought: "思考",
		task: "任务",
		task_group: "任务组",
	};
	return labels[type];
}

function getStatusStyle(status: NonNullable<ThoughtNode["status"]>) {
	const styles = {
		pending: "bg-yellow-100 text-yellow-800",
		approved: "bg-green-100 text-green-800",
		rejected: "bg-red-100 text-red-800",
	};
	return styles[status];
}

function getStatusLabel(status: NonNullable<ThoughtNode["status"]>) {
	const labels = {
		pending: "待审批",
		approved: "已批准",
		rejected: "已拒绝",
	};
	return labels[status];
}

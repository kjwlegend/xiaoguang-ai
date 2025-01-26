"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Brain, Search, Tag, Wrench, Clock, Link } from "lucide-react";
import { useState, useEffect } from "react";
import type {
	TaskMemory,
	MemoryType,
	MemoryQuery,
} from "@/app/boss-mod/services/memory/types";
import { workspaceManager } from "../../services/workspace/manager";
import { WorkspaceState } from "../../services/workspace/types";

export function MemoryView() {
	const [memories, setMemories] = useState<TaskMemory[]>([]);
	const [query, setQuery] = useState<MemoryQuery>({});
	const [selectedType, setSelectedType] = useState<MemoryType | "all">("all");
	const [selectedMemory, setSelectedMemory] = useState<TaskMemory | null>(null);
	const [searchTerm, setSearchTerm] = useState("");

	// 加载记忆
	useEffect(() => {
		async function loadMemories() {
			try {
				const state = await workspaceManager.getState();
				setMemories(state.memories);
			} catch (error) {
				console.error("[MemoryView] Failed to load memories:", error);
			}
		}

		loadMemories();

		// 监听记忆更新
		const handleMemoryAdded = (memory: TaskMemory) => {
			setMemories((prev) => [...prev, memory]);
		};

		const handleMemoryUpdated = (memory: TaskMemory) => {
			setMemories((prev) => prev.map((m) => (m.id === memory.id ? memory : m)));
		};

		const handleStateUpdated = (state: WorkspaceState) => {
			setMemories(state.memories);
		};

		// 监听 workspace 事件
		workspaceManager.on("memory:added", handleMemoryAdded);
		workspaceManager.on("memory:updated", handleMemoryUpdated);
		workspaceManager.on("state:updated", handleStateUpdated);
		workspaceManager.on("memory:cleared", () => {
			setMemories([]);
			setSelectedMemory(null);
		});

		return () => {
			const cleanup = () => {
				setMemories([]);
				setSelectedMemory(null);
			};

			workspaceManager.off("memory:added", handleMemoryAdded);
			workspaceManager.off("memory:updated", handleMemoryUpdated);
			workspaceManager.off("state:updated", handleStateUpdated);
			workspaceManager.off("memory:cleared", cleanup);
		};
	}, []);

	// 过滤和搜索记忆
	const filteredMemories = memories
		.filter((memory) => {
			// 类型过滤
			if (selectedType !== "all" && memory.type !== selectedType) return false;

			// 搜索词过滤
			if (searchTerm) {
				const searchLower = searchTerm.toLowerCase();
				return (
					memory.content.toLowerCase().includes(searchLower) ||
					memory.taskContext.taskType.toLowerCase().includes(searchLower) ||
					memory.metadata?.tags?.some((tag) =>
						tag.toLowerCase().includes(searchLower),
					) ||
					memory.relationships.concepts.some((concept) =>
						concept.toLowerCase().includes(searchLower),
					)
				);
			}

			return true;
		})
		.sort((a, b) => {
			// 按时间倒序排列
			return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
		});

	return (
		<div className="flex h-full flex-col p-4">
			{/* 顶部控制区 */}
			<div className="mb-4 flex items-center space-x-4">
				<div className="relative flex-1">
					<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
					<Input
						placeholder="搜索记忆..."
						className="pl-9"
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
					/>
				</div>
				<Select
					value={selectedType}
					onValueChange={(value) =>
						setSelectedType(value as MemoryType | "all")
					}
				>
					<SelectTrigger className="w-[140px]">
						<SelectValue placeholder="记忆类型" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="all">全部类型</SelectItem>
						<SelectItem value="experience">经验</SelectItem>
						<SelectItem value="solution">解决方案</SelectItem>
						<SelectItem value="error">错误处理</SelectItem>
						<SelectItem value="concept">概念</SelectItem>
						<SelectItem value="reflection">反思</SelectItem>
						<SelectItem value="validation">验证</SelectItem>
					</SelectContent>
				</Select>
				<Button variant="outline">
					<Tag className="mr-2 h-4 w-4" />
					标签
				</Button>
			</div>

			{/* 记忆卡片网格 */}
			<ScrollArea className="flex-1">
				{filteredMemories.length === 0 ? (
					<div className="flex h-full items-center justify-center text-muted-foreground">
						{searchTerm ? "没有找到匹配的记忆" : "暂无记忆"}
					</div>
				) : (
					<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
						{filteredMemories.map((memory) => (
							<MemoryCard
								key={memory.id}
								memory={memory}
								onClick={() => setSelectedMemory(memory)}
							/>
						))}
					</div>
				)}
			</ScrollArea>

			{/* 记忆详情对话框 */}
			<Dialog
				open={!!selectedMemory}
				onOpenChange={() => setSelectedMemory(null)}
			>
				<DialogContent className="max-w-2xl">
					<DialogHeader>
						<DialogTitle>记忆详情</DialogTitle>
					</DialogHeader>
					{selectedMemory && <MemoryDetail memory={selectedMemory} />}
				</DialogContent>
			</Dialog>
		</div>
	);
}

function MemoryCard({
	memory,
	onClick,
}: {
	memory: TaskMemory;
	onClick: () => void;
}) {
	return (
		<Card
			className="cursor-pointer p-4 transition-colors hover:bg-accent/50"
			onClick={onClick}
		>
			<div className="space-y-3">
				<div className="flex items-start justify-between">
					<div className="space-y-1">
						<div className="flex items-center space-x-2">
							<Badge variant="outline" className={getTypeStyle(memory.type)}>
								{getTypeLabel(memory.type)}
							</Badge>
							<span className="text-xs text-muted-foreground">
								{memory.timestamp}
							</span>
						</div>
						<p className="line-clamp-3 text-sm">{memory.content}</p>
					</div>
				</div>

				<div className="flex items-center space-x-4 text-xs text-muted-foreground">
					<div className="flex items-center space-x-1">
						<Link className="h-4 w-4" />
						<span>来自: {memory.taskContext.taskType}</span>
					</div>
					<div className="flex items-center space-x-1">
						<Brain className="h-4 w-4" />
						<span>使用 {memory.metadata?.useCount} 次</span>
					</div>
				</div>

				<div className="flex flex-wrap gap-1">
					{memory.metadata?.tags?.slice(0, 3).map((tag) => (
						<Badge key={tag} variant="secondary" className="text-xs">
							{tag}
						</Badge>
					))}
					{memory.metadata?.tags && memory.metadata.tags.length > 3 && (
						<Badge variant="secondary" className="text-xs">
							+{memory.metadata.tags.length - 3}
						</Badge>
					)}
				</div>
			</div>
		</Card>
	);
}

function MemoryDetail({ memory }: { memory: TaskMemory }) {
	const isReflection = memory.type === "reflection";
	const reflection = memory.metadata?.reflection;

	return (
		<div className="h-[80vh] space-y-6 overflow-y-auto p-2">
			{/* 头部信息 */}
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2">
					<Badge variant="outline" className={getTypeStyle(memory.type)}>
						{getTypeLabel(memory.type)}
					</Badge>
					<span className="text-sm text-muted-foreground">ID: {memory.id}</span>
				</div>
				<div className="flex items-center gap-2 text-sm text-muted-foreground">
					<Clock className="h-4 w-4" />
					<time dateTime={memory.timestamp}>
						{new Date(memory.timestamp).toLocaleString()}
					</time>
				</div>
			</div>

			{/* 主要内容 */}
			<div className="space-y-2">
				<h4 className="text-sm font-medium">记忆内容</h4>
				<ScrollArea className="h-[200px]">
					<div className="rounded-lg border bg-card p-4">
						<p className="whitespace-pre-wrap text-sm">{memory.content}</p>
					</div>
				</ScrollArea>
			</div>

			{/* 反思质量评估 */}
			{isReflection && reflection && (
				<div className="space-y-2">
					<h4 className="text-sm font-medium">反思评估</h4>
					<Card className="p-4">
						<div className="space-y-4">
							<div className="flex items-center justify-between">
								<div className="flex items-center gap-2">
									<Badge
										variant={reflection.success ? "default" : "destructive"}
									>
										{reflection.success ? "成功" : "失败"}
									</Badge>
									<span className="text-sm font-medium">
										质量评分: {reflection.quality.score}/10
									</span>
								</div>
								{reflection.needsReplanning && (
									<Badge variant="secondary">需要重新规划</Badge>
								)}
							</div>

							<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
								<div className="space-y-2">
									<h5 className="text-sm font-medium text-green-600">优势</h5>
									<ul className="space-y-1">
										{reflection.quality.strengths.map((strength, idx) => (
											<li key={idx} className="text-sm">
												• {strength}
											</li>
										))}
									</ul>
								</div>
								<div className="space-y-2">
									<h5 className="text-sm font-medium text-red-600">不足</h5>
									<ul className="space-y-1">
										{reflection.quality.weaknesses.map((weakness, idx) => (
											<li key={idx} className="text-sm">
												• {weakness}
											</li>
										))}
									</ul>
								</div>
							</div>
						</div>
					</Card>
				</div>
			)}

			{/* 改进建议 */}
			{isReflection &&
				reflection?.improvements &&
				reflection.improvements.length > 0 && (
					<div className="space-y-2">
						<h4 className="text-sm font-medium">改进建议</h4>
						<Card className="p-4">
							<div className="space-y-3">
								<div className="flex flex-col gap-2">
									{reflection.improvements.map((improvement, index) => (
										<div
											key={index}
											className="flex items-start gap-2 rounded-lg border p-2 text-sm"
										>
											<Badge
												variant={
													typeof improvement === "string"
														? "secondary"
														: improvement.priority === "high"
															? "destructive"
															: improvement.priority === "medium"
																? "default"
																: "secondary"
												}
											>
												{typeof improvement === "string"
													? "建议"
													: improvement.type || "建议"}
											</Badge>
											<p>
												{typeof improvement === "string"
													? improvement
													: improvement.description}
											</p>
										</div>
									))}
								</div>
							</div>
						</Card>
					</div>
				)}

			{/* 学习收获 */}
			{isReflection &&
				reflection?.learnings &&
				reflection.learnings.length > 0 && (
					<div className="space-y-2">
						<h4 className="text-sm font-medium">学习收获</h4>
						<div className="grid grid-cols-1 gap-4">
							{reflection.learnings.map((learning, idx) => (
								<Card key={idx} className="p-4">
									<div className="space-y-2">
										<div className="flex items-center justify-between">
											<h5 className="font-medium">{learning.concept}</h5>
											<Badge variant="outline">
												重要性: {learning.importance}/5
											</Badge>
										</div>
										<p className="text-sm text-muted-foreground">
											应用场景: {learning.description}
										</p>
									</div>
								</Card>
							))}
						</div>
					</div>
				)}

			{/* 任务上下文 */}
			<div className="space-y-4">
				<h4 className="text-sm font-medium">任务上下文</h4>
				<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
					<Card className="p-4">
						<div className="space-y-3">
							<div className="flex items-center gap-2">
								<Link className="h-4 w-4" />
								<span className="text-sm font-medium">任务信息</span>
							</div>
							<div className="space-y-2 text-sm">
								<p>任务ID: {memory.taskContext.taskId}</p>
								<p>任务目标: {memory.taskContext.taskGoal}</p>
								<p>任务类型: {memory.taskContext.taskType}</p>
							</div>
						</div>
					</Card>

					<Card className="p-4">
						<div className="space-y-3">
							<div className="flex items-center gap-2">
								<Wrench className="h-4 w-4" />
								<span className="text-sm font-medium">使用工具</span>
							</div>
							<div className="flex flex-wrap gap-2">
								{memory.taskContext.toolsUsed.map((tool) => (
									<Badge key={tool} variant="secondary">
										{tool}
									</Badge>
								))}
							</div>
						</div>
					</Card>
				</div>
			</div>

			{/* 关联信息 */}
			<div className="space-y-4">
				<h4 className="text-sm font-medium">关联信息</h4>
				<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
					<Card className="p-4">
						<div className="space-y-3">
							<div className="flex items-center gap-2">
								<Brain className="h-4 w-4" />
								<span className="text-sm font-medium">相关概念</span>
							</div>
							<div className="flex flex-wrap gap-2">
								{memory.relationships.concepts.map((concept) => (
									<Badge key={concept} variant="outline">
										{concept}
									</Badge>
								))}
							</div>
						</div>
					</Card>

					<Card className="p-4">
						<div className="space-y-3">
							<div className="flex items-center gap-2">
								<Link className="h-4 w-4" />
								<span className="text-sm font-medium">相关任务</span>
							</div>
							<div className="flex flex-wrap gap-2">
								{memory.relationships.relatedTasks.map((taskId) => (
									<Badge key={taskId} variant="outline">
										{taskId}
									</Badge>
								))}
							</div>
						</div>
					</Card>

					<Card className="p-4">
						<div className="space-y-3">
							<div className="flex items-center gap-2">
								<Tag className="h-4 w-4" />
								<span className="text-sm font-medium">标签</span>
							</div>
							<div className="flex flex-wrap gap-2">
								{memory.metadata?.tags?.map((tag) => (
									<Badge key={tag} variant="secondary">
										{tag}
									</Badge>
								))}
							</div>
						</div>
					</Card>
				</div>
			</div>

			{/* 元数据和统计 - 移除改进建议部分 */}
			<div className="space-y-4">
				<h4 className="text-sm font-medium">使用统计</h4>
				<Card className="p-4">
					<div className="space-y-3">
						<div className="flex items-center gap-2">
							<Brain className="h-4 w-4" />
							<span className="text-sm font-medium">使用情况</span>
						</div>
						<div className="grid grid-cols-2 gap-4 text-sm">
							<div>
								<p className="text-muted-foreground">使用次数</p>
								<p className="text-xl font-semibold">
									{memory.metadata?.useCount ?? 0}
								</p>
							</div>
							<div>
								<p className="text-muted-foreground">成功率</p>
								<p className="text-xl font-semibold">
									{((memory.metadata?.successRate ?? 0) * 100).toFixed(0)}%
								</p>
							</div>
							<div>
								<p className="text-muted-foreground">重要性</p>
								<p className="text-xl font-semibold">
									{memory.metadata?.importance ?? 0}
								</p>
							</div>
							<div>
								<p className="text-muted-foreground">最后访问</p>
								<p className="text-sm">
									{memory.metadata?.lastAccessed
										? new Date(
												memory.metadata.lastAccessed,
											).toLocaleDateString()
										: "从未"}
								</p>
							</div>
						</div>
					</div>
				</Card>
			</div>
		</div>
	);
}

function getTypeStyle(type: MemoryType) {
	const styles: Record<MemoryType, string> = {
		experience: "bg-blue-100 text-blue-800",
		solution: "bg-green-100 text-green-800",
		error: "bg-red-100 text-red-800",
		concept: "bg-purple-100 text-purple-800",
		reflection: "bg-yellow-100 text-yellow-800",
		validation: "bg-gray-100 text-gray-800",
		search: "bg-gray-100 text-gray-800",
	};
	return styles[type];
}

function getTypeLabel(type: MemoryType) {
	const labels: Record<MemoryType, string> = {
		experience: "经验",
		solution: "解决方案",
		error: "错误",
		concept: "概念",
		reflection: "反思",
		validation: "验证",
		search: "搜索",
	};
	return labels[type];
}

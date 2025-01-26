"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
	Play,
	RefreshCcw,
	Wrench,
	Brain,
	CheckCircle2,
	FileOutput,
	ChevronDown,
	ChevronRight,
	Copy,
	RotateCcw,
	Search,
	Filter,
	Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import {
	ActionNode,
	ExecutionStep,
	ExecutionType,
} from "../../services/execution/types";
import { useWorkspace } from "@/app/boss-mod/contexts/workspace";
import { useServices } from "@/app/boss-mod/contexts/service-context";
import { toast } from "@/hooks/use-toast";
import { Markdown, markdownThemes } from "@/app/components/markdown";
import { useWorkspaceActions } from "../../hooks/useWorkspaceActions";

export function ActionsView() {
	const [searchTerm, setSearchTerm] = useState("");
	const [filterType, setFilterType] = useState<ExecutionType | "all">("all");
	const { state } = useWorkspace();
	const actionNodes = state.actions;
	const { services, isReady } = useServices();

	// 过滤动作列表
	const filteredActions = useMemo(() => {
		return actionNodes.filter((action) => {
			const matchesSearch =
				action.taskContent.toLowerCase().includes(searchTerm.toLowerCase()) ||
				action.steps.some((step) =>
					step.content.toLowerCase().includes(searchTerm.toLowerCase()),
				);

			if (filterType === "all") return matchesSearch;
			return (
				matchesSearch && action.steps.some((step) => step.type === filterType)
			);
		});
	}, [actionNodes, searchTerm, filterType]);

	// 重试步骤的处理函数
	const handleRetry = async (action: any, step: any) => {
		// todo: 目前方法只是占位
		console.log("handleRetry", action, step);
		services.executionAgent.retryStep(step);
	};

	if (!isReady) {
		return (
			<div className="flex h-full items-center justify-center">
				<Loader2 className="h-6 w-6 animate-spin" />
			</div>
		);
	}

	return (
		<div className="flex h-full flex-col">
			<div className="flex-none border-b p-4">
				<div className="flex space-x-4">
					<div className="relative flex-1">
						<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
						<Input
							placeholder="搜索执行记录..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className="pl-9"
						/>
					</div>
					<Select
						value={filterType}
						onValueChange={(value) =>
							setFilterType(value as ExecutionType | "all")
						}
					>
						<SelectTrigger className="w-[180px]">
							<Filter className="mr-2 h-4 w-4" />
							<SelectValue placeholder="过滤类型" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">全部类型</SelectItem>
							<SelectItem value="execute">执行</SelectItem>
							<SelectItem value="use_tool">工具调用</SelectItem>
							<SelectItem value="save_memory">保存记忆</SelectItem>
							<SelectItem value="reflection">反思</SelectItem>
						</SelectContent>
					</Select>
				</div>
			</div>
			<ScrollArea className="flex-1">
				<div className="space-y-4 p-4">
					{filteredActions.map((action) => (
						<ActionTaskCard
							key={action.id}
							action={action}
							onRetry={(step) => handleRetry(action, step)}
						/>
					))}
				</div>
			</ScrollArea>
		</div>
	);
}

function getStepIcon(type: ExecutionType) {
	const icons: Record<ExecutionType, React.ReactNode> = {
		execute: <Play className="h-4 w-4" />,
		use_tool: <Wrench className="h-4 w-4" />,
		save_memory: <Brain className="h-4 w-4" />,
		reflection: <RefreshCcw className="h-4 w-4" />,
		output: <FileOutput className="h-4 w-4" />,
	};
	return icons[type];
}

function getStepLabel(type: ExecutionType) {
	const labels: Record<ExecutionType, string> = {
		execute: "执行",
		use_tool: "工具调用",
		save_memory: "保存记忆",
		reflection: "反思",
		output: "输出",
	};
	return labels[type];
}

function ActionTaskCard({
	action,
	onRetry,
}: {
	action: ActionNode;
	onRetry: (action: any) => Promise<void>;
}) {
	const [isExpanded, setIsExpanded] = useState(true);

	return (
		<Card className="p-4">
			<div className="space-y-3">
				{/* Task Header */}
				<div className="flex items-center justify-between">
					<div className="flex items-center space-x-3">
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
						<div>
							<h3 className="font-medium">{action.taskContent}</h3>
							<p className="text-xs text-muted-foreground">
								{action.timestamp}
							</p>
						</div>
					</div>
					<ExecutionStatus status={action.status} />
				</div>

				{/* Steps */}
				{isExpanded && (
					<div className="ml-6 space-y-3 border-l pl-4">
						{action.steps.map((step) => (
							<ActionStepCard key={step.id} step={step} onRetry={onRetry} />
						))}
					</div>
				)}
			</div>
		</Card>
	);
}

function ActionStepCard({
	step,
	onRetry,
}: {
	step: ExecutionStep;
	onRetry: (action: any) => Promise<void>;
}) {
	const [showDetails, setShowDetails] = useState(false);
	const [isRetrying, setIsRetrying] = useState(false);
	const { toast } = useToast();

	// 处理重试
	const handleRetry = async (step: any) => {
		try {
			setIsRetrying(true);
			await onRetry(step);
			// 固定等待1秒
			await new Promise((resolve) => setTimeout(resolve, 1000));
		} catch (error) {
			toast({
				variant: "destructive",
				description: "重试失败，请稍后再试",
			});
		} finally {
			setIsRetrying(false);
		}
	};

	const handleCopy = (text: string) => {
		navigator.clipboard.writeText(text);
		toast({
			description: "已复制到剪贴板",
		});
	};

	// 格式化结果输出
	const formatOutput = (output: any) => {
		if (typeof output === "string") return output;
		return JSON.stringify(output, null, 2);
	};

	return (
		<div className="space-y-2">
			<div className="flex items-start justify-between">
				<div className="flex items-center space-x-2">
					<ExecutionIcon type={step.type} />
					<div>
						<div className="flex items-center space-x-2">
							<span className="text-sm">{step.content}</span>
							<ExecutionStatus status={step.status} />
						</div>
						<p>
							<span className="text-xs text-muted-foreground">
								预期结果:
								{step.expectedOutcome}
							</span>
						</p>
						<span className="text-xs text-muted-foreground">
							{step.timestamp}
						</span>
					</div>
				</div>
				<div className="flex items-center space-x-2">
					{step.status === "failed" && (
						<Button
							variant="ghost"
							size="sm"
							onClick={() => handleRetry(step)}
							disabled={isRetrying}
						>
							{isRetrying ? (
								<Loader2 className="mr-1 h-4 w-4 animate-spin" />
							) : (
								<RotateCcw className="mr-1 h-4 w-4" />
							)}
							重试
						</Button>
					)}
					<Button
						variant="ghost"
						size="sm"
						onClick={() => handleCopy(JSON.stringify(step.metadata, null, 2))}
					>
						<Copy className="mr-1 h-4 w-4" />
						复制
					</Button>
					<Button
						variant="ghost"
						size="sm"
						onClick={() => setShowDetails(!showDetails)}
					>
						{showDetails ? "隐藏详情" : "查看详情"}
					</Button>
				</div>
			</div>
			{showDetails && (
				<div className="space-y-2">
					{/* Input Parameters (if exists) */}
					{step.input && (
						<div className="group relative rounded-md bg-gray-50 p-3">
							<div className="flex items-start justify-between">
								<span className="text-xs font-medium text-gray-500">
									输入参数
								</span>
								<Button
									variant="ghost"
									size="sm"
									className="opacity-0 transition-opacity group-hover:opacity-100"
									onClick={() =>
										handleCopy(JSON.stringify(step.input, null, 2))
									}
								>
									<Copy className="h-3 w-3" />
								</Button>
							</div>
							<div className="font-mono text-sm text-gray-700">
								<pre>{JSON.stringify(step.input, null, 2)}</pre>
							</div>
						</div>
					)}

					{/* Reflection Response */}
					{step.reflectionResponse && (
						<div className="space-y-2 rounded-md bg-blue-50 p-3">
							{Object.entries(step.reflectionResponse).map(([key, value]) => (
								<div key={key} className="group relative">
									<div className="flex items-start justify-between">
										<span className="text-xs font-medium text-blue-500">
											{key === "thought"
												? "思考过程"
												: key === "reasoning"
													? "推理过程"
													: "执行计划"}
										</span>
										<Button
											variant="ghost"
											size="sm"
											className="opacity-0 transition-opacity group-hover:opacity-100"
											onClick={() => value && handleCopy(value)}
										>
											<Copy className="h-3 w-3" />
										</Button>
									</div>
									<p className="whitespace-pre-line text-sm text-blue-700">
										{value}
									</p>
								</div>
							))}
						</div>
					)}

					{/* Tool Response */}
					{step.result && step.result.type === "tool" && (
						<div className="group relative rounded-md bg-purple-50 p-3">
							<div className="flex items-start justify-between">
								<div className="space-y-1">
									<span className="text-xs font-medium text-purple-500">
										工具调用: {step.result.toolUsed}
									</span>
									{step.result.fromCache && (
										<span className="ml-2 text-xs text-purple-400">(缓存)</span>
									)}
								</div>
								<Button
									variant="ghost"
									size="sm"
									className="opacity-0 transition-opacity group-hover:opacity-100"
									onClick={() => handleCopy(formatOutput(step.result?.output))}
								>
									<Copy className="h-3 w-3" />
								</Button>
							</div>
							<div className="font-mono text-sm text-purple-700">
								<pre>{formatOutput(step.result.output)}</pre>
							</div>
						</div>
					)}

					{/* Text Result */}
					{step.result && step.result.type === "text" && (
						<div className="group relative rounded-md bg-green-50 p-3">
							<div className="flex items-start justify-between">
								<span className="text-xs font-medium text-green-500">
									执行结果
								</span>
								<Button
									variant="ghost"
									size="sm"
									className="opacity-0 transition-opacity group-hover:opacity-100"
									onClick={() => handleCopy(step.result?.output)}
								>
									<Copy className="h-3 w-3" />
								</Button>
							</div>
							<div className="prose prose-sm max-w-none text-green-700">
								<Markdown
									content={step.result.output}
									config={{
										theme: {
											...markdownThemes.dark,
											prose: "prose prose-sm max-w-none prose-green",
										},
									}}
								/>
							</div>
						</div>
					)}

					{/* Error Result */}
					{step.result && step.result.type === "error" && (
						<div className="group relative rounded-md bg-red-50 p-3">
							<div className="flex items-start justify-between">
								<span className="text-xs font-medium text-red-500">
									执行错误
								</span>
								<Button
									variant="ghost"
									size="sm"
									className="opacity-0 transition-opacity group-hover:opacity-100"
									onClick={() => handleCopy(step.result?.error || "")}
								>
									<Copy className="h-3 w-3" />
								</Button>
							</div>
							<div className="text-sm text-red-700">{step.result.error}</div>
						</div>
					)}
				</div>
			)}
		</div>
	);
}

function ExecutionIcon({ type }: { type: ExecutionType }) {
	const icons: Record<ExecutionType, JSX.Element> = {
		execute: <Play className="h-4 w-4 text-blue-500" />,
		use_tool: <Wrench className="h-4 w-4 text-purple-500" />,
		save_memory: <Brain className="h-4 w-4 text-green-500" />,
		reflection: <RefreshCcw className="h-4 w-4 text-yellow-500" />,
		output: <FileOutput className="h-4 w-4 text-cyan-500" />,
	};
	return icons[type];
}

function ExecutionStatus({ status }: { status: ExecutionStep["status"] }) {
	const styles = {
		pending: "bg-gray-100 text-gray-800",
		executing: "bg-blue-100 text-blue-800",
		completed: "bg-green-100 text-green-800",
		failed: "bg-red-100 text-red-800",
	};

	const labels = {
		pending: "等待中",
		executing: "执行中",
		completed: "已完成",
		failed: "失败",
	};
	return (
		<Badge variant="outline" className={styles[status as keyof typeof styles]}>
			{labels[status as keyof typeof labels]}
		</Badge>
	);
}

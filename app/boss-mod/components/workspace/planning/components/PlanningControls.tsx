import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Play, StopCircle, ChevronDown, ChevronUp } from "lucide-react";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useState } from "react";
import { LANGUAGE_OPTIONS, type PlanningConstraints } from "../types";

interface PlanningControlsProps {
	isThinking: boolean;
	currentPrompt: string;
	constraints: PlanningConstraints;
	onPromptChange: (value: string) => void;
	onConstraintsChange: (constraints: Partial<PlanningConstraints>) => void;
	onStart: () => void;
	onStop: () => void;
}

export function PlanningControls({
	isThinking,
	currentPrompt,
	constraints,
	onPromptChange,
	onConstraintsChange,
	onStart,
	onStop,
}: PlanningControlsProps) {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<div className="space-y-4">
			{/* 标题行：目标标签和语言选择 */}
			<div className="flex items-center justify-between">
				<Label className="text-base font-semibold">目标</Label>
				<div className="flex items-center space-x-4">
					<div className="w-[120px]">
						<Select
							value={constraints.language}
							onValueChange={(value) =>
								onConstraintsChange({
									language: value as PlanningConstraints["language"],
								})
							}
							disabled={isThinking}
						>
							<SelectTrigger className="h-8">
								<SelectValue placeholder="选择语言" />
							</SelectTrigger>
							<SelectContent>
								{LANGUAGE_OPTIONS.map((option) => (
									<SelectItem key={option.value} value={option.value}>
										{option.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<Collapsible open={isOpen} onOpenChange={setIsOpen}>
						<CollapsibleTrigger asChild>
							<Button
								variant="ghost"
								size="sm"
								className="h-8 px-2 transition-colors hover:bg-accent"
							>
								{isOpen ? (
									<ChevronUp className="h-4 w-4 transition-transform duration-200" />
								) : (
									<ChevronDown className="h-4 w-4 transition-transform duration-200" />
								)}
								<span className="ml-1 text-sm">高级选项</span>
							</Button>
						</CollapsibleTrigger>
					</Collapsible>
				</div>
			</div>

			{/* 目标输入区 */}
			<Textarea
				value={currentPrompt}
				onChange={(e) => onPromptChange(e.target.value)}
				placeholder="请输入您想要完成的目标..."
				className="min-h-[100px] text-base transition-all duration-200"
				disabled={isThinking}
			/>

			{/* 高级选项区域 */}
			<Collapsible open={isOpen} onOpenChange={setIsOpen}>
				<CollapsibleContent className="transition-all duration-300 data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
					<div className="mt-2 grid grid-cols-2 gap-4 rounded-md border p-4">
						<div className="space-y-2">
							<Label className="text-sm text-muted-foreground">背景信息</Label>
							<Textarea
								value={constraints.background}
								onChange={(e) =>
									onConstraintsChange({ background: e.target.value })
								}
								placeholder="项目背景信息..."
								className="h-[80px] resize-none transition-colors"
								disabled={isThinking}
							/>
						</div>

						<div className="space-y-2">
							<Label className="text-sm text-muted-foreground">目标受众</Label>
							<Textarea
								value={constraints.audience}
								onChange={(e) =>
									onConstraintsChange({ audience: e.target.value })
								}
								placeholder="描述目标受众..."
								className="h-[80px] resize-none transition-colors"
								disabled={isThinking}
							/>
						</div>

						<div className="space-y-2">
							<Label className="text-sm text-muted-foreground">风格要求</Label>
							<Textarea
								value={constraints.style}
								onChange={(e) => onConstraintsChange({ style: e.target.value })}
								placeholder="描述风格要求..."
								className="h-[80px] resize-none transition-colors"
								disabled={isThinking}
							/>
						</div>

						<div className="space-y-2">
							<Label className="text-sm text-muted-foreground">
								自定义要求
							</Label>
							<Textarea
								value={constraints.customRequirements}
								onChange={(e) =>
									onConstraintsChange({ customRequirements: e.target.value })
								}
								placeholder="其他自定义要求..."
								className="h-[80px] resize-none transition-colors"
								disabled={isThinking}
							/>
						</div>
					</div>
				</CollapsibleContent>
			</Collapsible>

			{/* 操作按钮区 */}
			<div className="flex justify-end space-x-2">
				{!isThinking ? (
					<Button
						onClick={onStart}
						disabled={!currentPrompt.trim()}
						className="w-24 transition-all duration-200"
					>
						<Play className="mr-2 h-4 w-4" />
						开始
					</Button>
				) : (
					<Button
						onClick={onStop}
						variant="destructive"
						className="w-24 transition-all duration-200"
					>
						<StopCircle className="mr-2 h-4 w-4" />
						停止
					</Button>
				)}
			</div>
		</div>
	);
}

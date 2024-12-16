"use client";

import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

import type { ModelType } from "./AgentControlPanel";

// 定义模型选项
const MODEL_OPTIONS = [
	{ value: "gpt-4o" as ModelType, label: "GPT-4o" },
	{ value: "doubao-pro-32k" as ModelType, label: "豆包" },
	{ value: "deepseek-chat" as ModelType, label: "DeepSeek" },
] as const;

interface ModelSelectorProps {
	planningModel: ModelType;
	memoryModel: ModelType;
	actionModel: ModelType;
	onPlanningModelChange: (model: ModelType) => void;
	onMemoryModelChange: (model: ModelType) => void;
	onActionModelChange: (model: ModelType) => void;
}

export function ModelSelector({
	planningModel,
	memoryModel,
	actionModel,
	onPlanningModelChange,
	onMemoryModelChange,
	onActionModelChange,
}: ModelSelectorProps) {
	return (
		<div className="space-y-2 border-t pt-4">
			<h3 className="font-medium">模型选择</h3>
			<div className="space-y-2">
				<div className="flex items-center">
					<label className="w-20 text-sm text-muted-foreground">规划模型</label>
					<Select
						value={planningModel}
						onValueChange={(value) => onPlanningModelChange(value as ModelType)}
					>
						<SelectTrigger className="flex-1">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{MODEL_OPTIONS.map((option) => (
								<SelectItem key={option.value} value={option.value}>
									{option.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>

				<div className="flex items-center">
					<label className="w-20 text-sm text-muted-foreground">记忆模型</label>
					<Select
						value={memoryModel}
						onValueChange={(value) => onMemoryModelChange(value as ModelType)}
					>
						<SelectTrigger className="flex-1">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{MODEL_OPTIONS.map((option) => (
								<SelectItem key={option.value} value={option.value}>
									{option.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>

				<div className="flex items-center">
					<label className="w-20 text-sm text-muted-foreground">行动模型</label>
					<Select
						value={actionModel}
						onValueChange={(value) => onActionModelChange(value as ModelType)}
					>
						<SelectTrigger className="flex-1">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{MODEL_OPTIONS.map((option) => (
								<SelectItem key={option.value} value={option.value}>
									{option.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
			</div>
		</div>
	);
}

"use client";

import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

type ModelType = (typeof MODEL_OPTIONS)[number]["value"];

const MODEL_OPTIONS = [
	{ value: "gpt-4o", label: "GPT-4o" },
	{ value: "doubao-pro-32k", label: "豆包" },
	{ value: "deepseek-chat", label: "DeepSeek" },
] as const;

interface ModelSelectorProps {
	planningModel: ModelType;
	memoryModel: ModelType;
	actionModel: ModelType;
	onPlanningModelChange: (value: ModelType) => void;
	onMemoryModelChange: (value: ModelType) => void;
	onActionModelChange: (value: ModelType) => void;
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

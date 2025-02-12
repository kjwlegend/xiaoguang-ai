"use client";

import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

import { serviceManager } from "../../services/service-manager";
import { useEffect, useState } from "react";
import type { ModelType } from "@/app/services/llm/types";

// 定义模型选项
const MODEL_OPTIONS = [
	{ value: "gpt-4o" as ModelType, label: "GPT-4o" },
	{ value: "gpt-4o-mini" as ModelType, label: "GPT-4o-mini" },
	{ value: "doubao-pro-32k" as ModelType, label: "豆包Pro-32k" },
	{ value: "deepseek-chat" as ModelType, label: "DeepSeek" },
	{ value: "deepseek-reasoner" as ModelType, label: "DeepSeek-R1" },
	{ value: "gemini-2.0-flash-exp" as ModelType, label: "gemini-2.0-flash-exp" },
	{
		value: "gemini-2.0-flash-thinking-exp" as ModelType,
		label: "gemini-2.0-flash-thinking-exp",
	},
	{ value: "gemini-2.0-pro-exp" as ModelType, label: "gemini-2.0-pro-exp" },
	{ value: "qwen-2.5-vl" as ModelType, label: "Qwen-2.5-vl" },
] as const;
export function ModelSelector() {
	const [modelPreference, setModelPreference] = useState(
		serviceManager.modelPreference,
	);

	useEffect(() => {
		const handleModelChange = (newPreference: typeof modelPreference) => {
			setModelPreference(newPreference);
		};

		serviceManager.on("modelPreferenceChanged", handleModelChange);
		return () => {
			serviceManager.off("modelPreferenceChanged", handleModelChange);
		};
	}, []);

	const updateModel = (key: keyof typeof modelPreference, value: ModelType) => {
		serviceManager.setModelPreference({ [key]: value });
	};

	return (
		<div className="space-y-2 border-t pt-4">
			<h3 className="font-medium">模型选择</h3>
			<div className="space-y-2">
				<div className="flex items-center">
					<label className="w-20 text-sm text-muted-foreground">规划模型</label>
					<Select
						value={modelPreference.planningModel}
						onValueChange={(value: ModelType) =>
							updateModel("planningModel", value)
						}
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
						value={modelPreference.memoryModel}
						onValueChange={(value: ModelType) =>
							updateModel("memoryModel", value)
						}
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
						value={modelPreference.actionModel}
						onValueChange={(value: ModelType) =>
							updateModel("actionModel", value)
						}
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

export interface PlanningConstraints {
	background: string;
	audience: string;
	language: "zh" | "en" | "jp";
	style: string;
	customRequirements: string;
}

export const LANGUAGE_OPTIONS = [
	{ value: "zh", label: "中文" },
	{ value: "en", label: "English" },
	{ value: "jp", label: "日本語" },
] as const;

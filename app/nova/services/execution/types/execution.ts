import { Task, TaskStatus } from "../../tasks/types";

export interface ActionNode {
	id: string;
	taskId: string;
	taskContent: string;
	status: TaskStatus;
	timestamp: string;
	steps: ExecutionStep[];
	metadata?: {
		duration?: number;
		result?: any;
		error?: string;
	};
}

// Action 相关类型
export type ExecutionType =
	| "execute"
	| "use_tool"
	| "save_memory"
	| "reflection"
	| "output";

export interface ExecutionStep {
	id: string;
	taskId: string;
	type: ExecutionType;
	content: string;
	timestamp: string;
	status: TaskStatus;
	input?: Record<string, any>;
	tools?: string[];
	expectedOutcome?: string;
	result?: {
		success: boolean;
		output: any;
		error?: string;
		type: "tool" | "text" | "error";
		toolUsed?: string;
		fromCache?: boolean;
		stepId: string;
	};
	reflectionResponse?: {
		thought?: string;
		reasoning?: string;
		plan?: string;
	};
	metadata?: {
		memoryId?: string;
		startTime?: number;
		endTime?: number;
		duration?: number;
		attempts?: number;
		validation?: {
			isValid: boolean;
			reason: string;
		};
		error?: string;
	};
}

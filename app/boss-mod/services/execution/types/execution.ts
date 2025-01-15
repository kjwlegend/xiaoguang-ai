import { TaskStatus } from "../../tasks/types";
import { Tool } from "../../tools/types";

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
	llmResponse?: string;
	input?: Record<string, any>;
	tools?: string[];
	toolResponse?: {
		toolName?: string;
		toolResponse?: string;
	};
	functionCall?: {
		name: string;
		arguments: Record<string, any>;
		result: any;
	};
	reflectionResponse?: {
		thought?: string;
		reasoning?: string;
		plan?: string;
	};
	expectedOutcome?: string;
	metadata?: {
		memoryId?: string;
		startTime?: number;
		endTime?: number;
		duration?: number;
		attempts?: number;
		fromCache?: boolean;
		validation?: {
			isValid: boolean;
			reason: string;
		};
		error?: string;
	};
	_toolsMap?: Record<string, Tool>;
}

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

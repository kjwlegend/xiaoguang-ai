import { ExecutionContext, ExecutionTask } from "../types";
import { ExecutionStep } from "./execution";
import { TaskMemory } from "../../memory/types";
import { ReflectionResult, ExecutionResult } from "./results";
import { Tool } from "../../tools/types";

// 执行事件类型
export type ExecutionEventType =
	| "execution:started"
	| "execution:completed"
	| "execution:failed"
	| "execution:paused"
	| "execution:resumed"
	| "step:started"
	| "step:completed"
	| "step:failed"
	| "tool:called"
	| "tool:succeeded"
	| "tool:failed"
	| "memory:added"
	| "memory:accessed"
	| "context:initialized"
	| "context:updated"
	| "context:reset"
	| "error";

// 事件数据映射
export interface ExecutionEventDataMap {
	"execution:started": {
		task: ExecutionTask;
		context: ExecutionContext;
	};
	"execution:completed": {
		task: ExecutionTask;
		result: ExecutionResult;
		reflection: ReflectionResult;
	};
	"execution:failed": {
		task: ExecutionTask;
		error: Error;
		context: ExecutionContext;
	};
	"execution:paused": {
		task: ExecutionTask;
		reason?: string;
		timestamp: number;
	};
	"execution:resumed": {
		task: ExecutionTask;
		pauseDuration: number;
	};
	"step:started": {
		task: ExecutionTask;
		step: ExecutionStep;
		context: ExecutionContext;
	};
	"step:completed": {
		task: ExecutionTask;
		step: ExecutionStep;
		result: any;
		duration: number;
	};
	"step:failed": {
		task: ExecutionTask;
		step: ExecutionStep;
		error: Error;
		context: ExecutionContext;
	};
	"tool:called": {
		tool: Tool;
		params: any;
		context: ExecutionContext;
	};
	"tool:succeeded": {
		tool: Tool;
		params: any;
		result: any;
		duration: number;
	};
	"tool:failed": {
		tool: Tool;
		params: any;
		error: Error;
		context: ExecutionContext;
	};
	"memory:added": {
		memory: TaskMemory;
		context: ExecutionContext;
	};
	"memory:accessed": {
		memoryId: string;
		context: ExecutionContext;
		reason: string;
	};
	"context:initialized": {
		context: ExecutionContext;
	};
	"context:updated": {
		previous: Partial<ExecutionContext>;
		current: ExecutionContext;
		changes: string[];
	};
	"context:reset": {
		previous: ExecutionContext | null;
	};
	error: {
		error: Error;
		context?: ExecutionContext;
		source: string;
	};
}

// 事件监听器类型
export type ExecutionEventListener<T extends ExecutionEventType> = (
	data: ExecutionEventDataMap[T],
) => void | Promise<void>;

// 事件发布者接口
export interface ExecutionEventEmitter {
	emit<T extends ExecutionEventType>(
		event: T,
		data: ExecutionEventDataMap[T],
	): boolean;

	on<T extends ExecutionEventType>(
		event: T,
		listener: ExecutionEventListener<T>,
	): this;

	off<T extends ExecutionEventType>(
		event: T,
		listener: ExecutionEventListener<T>,
	): this;

	once<T extends ExecutionEventType>(
		event: T,
		listener: ExecutionEventListener<T>,
	): this;
}

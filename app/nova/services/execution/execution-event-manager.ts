import { EventEmitter } from "events";
import {
	ExecutionEventType,
	ExecutionContext,
	ExecutionTask,
	ExecutionStep,
	ExecutionEventDataMap,
} from "./types";

interface EventSubscription {
	event: ExecutionEventType;
	handler: (data: any) => void;
	filter?: (data: any) => boolean;
}

interface EventMetadata {
	timestamp: number;
	contextId?: string;
	taskId?: string;
	stepId?: string;
	source: string;
}

type EventWithMetadata<T> = T & {
	metadata: EventMetadata;
};

export class ExecutionEventManager extends EventEmitter {
	private subscriptions: Map<string, EventSubscription[]> = new Map();
	private eventHistory: EventWithMetadata<any>[] = [];
	private readonly maxHistorySize = 1000;

	constructor() {
		super();
		this.setupInternalHandlers();
	}

	/**
	 * 发布执行事件
	 */
	publish<E extends ExecutionEventType>(
		event: E,
		data: ExecutionEventDataMap[E],
		source: string,
		context?: ExecutionContext,
	): void {
		const eventWithMetadata: EventWithMetadata<ExecutionEventDataMap[E]> = {
			...data,
			metadata: {
				timestamp: Date.now(),
				contextId: context?.tasks.current.id,
				taskId: this.extractTaskId(data),
				stepId: this.extractStepId(data),
				source,
			},
		};

		// 存储事件历史
		this.addToHistory(event, eventWithMetadata);

		// 触发事件
		this.emit(event, eventWithMetadata);

		// 记录日志
		console.log(`[ExecutionEventManager] Event published: ${event}`, {
			source,
			contextId: context?.tasks.current.id,
			data: eventWithMetadata,
		});
	}

	/**
	 * 订阅执行事件
	 */
	subscribe<E extends ExecutionEventType>(
		event: E,
		handler: (data: EventWithMetadata<ExecutionEventDataMap[E]>) => void,
		options: {
			filter?: (data: EventWithMetadata<ExecutionEventDataMap[E]>) => boolean;
			once?: boolean;
		} = {},
	): () => void {
		const subscription: EventSubscription = {
			event,
			handler,
			filter: options.filter,
		};

		const subscriptions = this.subscriptions.get(event) || [];
		subscriptions.push(subscription);
		this.subscriptions.set(event, subscriptions);

		// 添加事件监听器
		const wrappedHandler = (
			data: EventWithMetadata<ExecutionEventDataMap[E]>,
		) => {
			if (!subscription.filter || subscription.filter(data)) {
				handler(data);
			}
		};

		if (options.once) {
			this.once(event, wrappedHandler);
		} else {
			this.on(event, wrappedHandler);
		}

		// 返回取消订阅函数
		return () => {
			this.unsubscribe(event, handler);
		};
	}

	/**
	 * 取消事件订阅
	 */
	private unsubscribe<E extends ExecutionEventType>(
		event: E,
		handler: (data: any) => void,
	): void {
		const subscriptions = this.subscriptions.get(event) || [];
		const index = subscriptions.findIndex((s) => s.handler === handler);

		if (index !== -1) {
			subscriptions.splice(index, 1);
			this.subscriptions.set(event, subscriptions);
			this.removeListener(event, handler);
		}
	}

	/**
	 * 获取事件历史
	 */
	getEventHistory(
		options: {
			event?: ExecutionEventType;
			contextId?: string;
			taskId?: string;
			startTime?: number;
			endTime?: number;
			limit?: number;
		} = {},
	): EventWithMetadata<any>[] {
		let filteredHistory = this.eventHistory;

		if (options.event) {
			filteredHistory = filteredHistory.filter((e) => e.type === options.event);
		}

		if (options.contextId) {
			filteredHistory = filteredHistory.filter(
				(e) => e.metadata.contextId === options.contextId,
			);
		}

		if (options.taskId) {
			filteredHistory = filteredHistory.filter(
				(e) => e.metadata.taskId === options.taskId,
			);
		}

		if (options.startTime) {
			filteredHistory = filteredHistory.filter(
				(e) => e.metadata.timestamp >= options.startTime!,
			);
		}

		if (options.endTime) {
			filteredHistory = filteredHistory.filter(
				(e) => e.metadata.timestamp <= options.endTime!,
			);
		}

		if (options.limit) {
			filteredHistory = filteredHistory.slice(-options.limit);
		}

		return filteredHistory;
	}

	/**
	 * 清除事件历史
	 */
	clearEventHistory(): void {
		this.eventHistory = [];
	}

	/**
	 * 设置内部事件处理器
	 */
	private setupInternalHandlers(): void {
		// 监听错误事件
		this.on("error", (error) => {
			console.error("[ExecutionEventManager] Error event received:", error);
		});

		// 监听状态变化事件
		this.on("step:started", (data) => {
			this.handleStepStateChange("started", data);
		});

		this.on("step:completed", (data) => {
			this.handleStepStateChange("completed", data);
		});

		this.on("step:failed", (data) => {
			this.handleStepStateChange("failed", data);
		});
	}

	/**
	 * 处理步骤状态变化
	 */
	private handleStepStateChange(
		state: "started" | "completed" | "failed",
		data: EventWithMetadata<any>,
	): void {
		console.log(`[ExecutionEventManager] Step ${state}:`, {
			stepId: data.metadata.stepId,
			taskId: data.metadata.taskId,
			timestamp: new Date(data.metadata.timestamp).toISOString(),
		});
	}

	/**
	 * 添加事件到历史记录
	 */
	private addToHistory<E extends ExecutionEventType>(
		event: E,
		data: EventWithMetadata<ExecutionEventDataMap[E]>,
	): void {
		this.eventHistory.push({ type: event, ...data });

		// 限制历史记录大小
		if (this.eventHistory.length > this.maxHistorySize) {
			this.eventHistory = this.eventHistory.slice(-this.maxHistorySize);
		}
	}

	/**
	 * 从事件数据中提取任务ID
	 */
	private extractTaskId(data: any): string | undefined {
		if (data.task) {
			return data.task.id;
		}
		return undefined;
	}

	/**
	 * 从事件数据中提取步骤ID
	 */
	private extractStepId(data: any): string | undefined {
		if (data.step) {
			return data.step.id;
		}
		return undefined;
	}

	// Event typing
	on<E extends ExecutionEventType>(
		event: E,
		listener: (data: EventWithMetadata<ExecutionEventDataMap[E]>) => void,
	): this {
		return super.on(event, listener);
	}

	once<E extends ExecutionEventType>(
		event: E,
		listener: (data: EventWithMetadata<ExecutionEventDataMap[E]>) => void,
	): this {
		return super.once(event, listener);
	}
}

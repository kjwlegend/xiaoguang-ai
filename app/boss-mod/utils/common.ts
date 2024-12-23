import type { TaskStatus } from "../types";

// ID 生成规则
export function generateId(
	type: "task" | "group" | "memory" | "step",
	id?: string,
): string {
	const prefix = {
		task: "T",
		group: "G",
		memory: "M",
		step: "S",
	}[type];

	const random = Math.random().toString(36).slice(2, 7);
	const originalId = id ? `-${id}` : "";

	return `${prefix}${originalId}-${random}`;
}

// 状态转换规则
export const allowedStatusTransitions: Record<TaskStatus, TaskStatus[]> = {
	pending: ["approved", "rejected"],
	approved: ["running", "failed"],
	rejected: [],
	running: ["completed", "failed"],
	completed: [],
	failed: ["pending"],
	processing: ["blocked", "paused", "completed"],
	blocked: ["processing", "failed"],
	paused: ["processing", "failed"],
};

export function getStatusStyle(status: TaskStatus) {
	const styles: Record<TaskStatus, string> = {
		pending: "bg-yellow-100 text-yellow-800",
		approved: "bg-green-100 text-green-800",
		rejected: "bg-red-100 text-red-800",
		running: "bg-blue-100 text-blue-800",
		completed: "bg-purple-100 text-purple-800",
		failed: "bg-red-100 text-red-800",
		processing: "bg-blue-100 text-blue-800",
		blocked: "bg-gray-100 text-gray-800",
		paused: "bg-orange-100 text-orange-800",
	};
	return styles[status];
}

export function getStatusLabel(status: TaskStatus) {
	const labels: Record<TaskStatus, string> = {
		pending: "待处理",
		approved: "已批准",
		rejected: "已拒绝",
		running: "执行中",
		completed: "已完成",
		failed: "失败",
		processing: "处理中",
		blocked: "已阻塞",
		paused: "已暂停",
	};
	return labels[status];
}

// 统一错误处理
export class TaskError extends Error {
	constructor(
		message: string,
		public taskId: string,
		public code: string,
		public context?: any,
	) {
		super(message);
		this.name = "TaskError";
	}
}

// 状态验证
export function validateStatusTransition(
	currentStatus: TaskStatus,
	newStatus: TaskStatus,
): boolean {
	const allowedTransitions = allowedStatusTransitions[currentStatus];
	return allowedTransitions.includes(newStatus);
}

import type { TaskStatus } from "../services/tasks/types";

// 状态转换规则
export const allowedStatusTransitions: Record<TaskStatus, TaskStatus[]> = {
	created: ["approved", "rejected"],
	approved: ["ready", "pending"],
	rejected: [],
	pending: ["ready"],
	ready: ["executing"],
	executing: ["completed", "failed", "paused"],
	completed: [],
	failed: ["pending", "executing"],
	paused: ["executing"],
};

export function getStatusStyle(status: TaskStatus) {
	const styles: Record<TaskStatus, string> = {
		created: "bg-yellow-100 text-yellow-800",
		approved: "bg-green-100 text-green-800",
		rejected: "bg-red-100 text-red-800",
		pending: "bg-yellow-100 text-yellow-800",
		ready: "bg-green-100 text-green-800",
		executing: "bg-blue-100 text-blue-800",
		completed: "bg-purple-100 text-purple-800",
		failed: "bg-red-100 text-red-800",
		paused: "bg-orange-100 text-orange-800",
	};
	return styles[status];
}

export function getStatusLabel(status: TaskStatus) {
	const labels: Record<TaskStatus, string> = {
		created: "等待批准",
		approved: "已批准",
		rejected: "已拒绝",
		pending: "等待依赖",
		ready: "可执行",
		executing: "执行中",
		paused: "已暂停",
		completed: "已完成",
		failed: "失败",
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

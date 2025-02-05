import type { WorkspaceEventMap, WorkspaceEventType } from "./events";

export interface IWorkspaceEventManager {
	// 事件订阅
	on<E extends WorkspaceEventType>(
		event: E,
		handler: (data: WorkspaceEventMap[E]) => void,
	): void;

	off<E extends WorkspaceEventType>(
		event: E,
		handler: (data: WorkspaceEventMap[E]) => void,
	): void;

	// 事件发送
	emit<E extends WorkspaceEventType>(
		event: E,
		data: WorkspaceEventMap[E],
	): void;

	// 事件管理
	clearListeners(): void;
	getListenerCount(event: WorkspaceEventType): number;
}

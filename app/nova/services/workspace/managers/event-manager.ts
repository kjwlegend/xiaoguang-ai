import { EventEmitter } from "events";
import type {
	IWorkspaceEventManager,
	WorkspaceEventMap,
	WorkspaceEventType,
} from "../types";

export class WorkspaceEventManager implements IWorkspaceEventManager {
	private emitter = new EventEmitter();
	private listenerCounts = new Map<WorkspaceEventType, number>();

	on<E extends WorkspaceEventType>(
		event: E,
		handler: (data: WorkspaceEventMap[E]) => void,
	): void {
		this.emitter.on(event, handler);
		this.updateListenerCount(event, 1);
	}

	off<E extends WorkspaceEventType>(
		event: E,
		handler: (data: WorkspaceEventMap[E]) => void,
	): void {
		this.emitter.off(event, handler);
		this.updateListenerCount(event, -1);
	}

	emit<E extends WorkspaceEventType>(
		event: E,
		data: WorkspaceEventMap[E],
	): void {
		this.emitter.emit(event, data);
	}

	clearListeners(): void {
		this.emitter.removeAllListeners();
		this.listenerCounts.clear();
	}

	getListenerCount(event: WorkspaceEventType): number {
		return this.listenerCounts.get(event) || 0;
	}

	private updateListenerCount(event: WorkspaceEventType, delta: number): void {
		const currentCount = this.listenerCounts.get(event) || 0;
		const newCount = Math.max(0, currentCount + delta);

		if (newCount === 0) {
			this.listenerCounts.delete(event);
		} else {
			this.listenerCounts.set(event, newCount);
		}
	}
}

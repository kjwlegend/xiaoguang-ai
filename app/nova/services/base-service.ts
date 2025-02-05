import { EventEmitter } from "events";
import type { ServiceManager } from "./service-manager";
import type { ServiceManagerConfig } from "./service-manager";

export abstract class BaseService extends EventEmitter {
	constructor(protected serviceManager: ServiceManager) {
		super();
	}

	protected get sessionId(): string {
		return this.serviceManager.sessionId;
	}

	protected get user(): ServiceManagerConfig["user"] {
		return this.serviceManager.user;
	}

	protected get currentState() {
		return this.serviceManager.currentState;
	}

	// 用于子类实现的可选清理方法
	clear?(): void;
}

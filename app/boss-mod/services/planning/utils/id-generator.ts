export type IdType = "task" | "group" | "memory" | "step" | "project" | "plan";

export class IdGenerator {
	private static taskCounter = 0;
	private static projectCounter = 0;
	private static usedIds = new Set<string>();

	private static prefixMap: Record<IdType, string> = {
		task: "T",
		group: "G",
		memory: "M",
		step: "S",
		project: "P",
		plan: "PL",
	};

	static generateId(type: IdType, originalId?: string): string {
		const prefix = this.prefixMap[type];
		const timestamp = Date.now();
		const random = Math.random().toString(36).slice(2, 7);
		const counter =
			type === "task"
				? ++this.taskCounter
				: type === "project"
					? ++this.projectCounter
					: "";
		const original = originalId ? `-${originalId}` : "";

		const id = `${prefix}${original}-${timestamp}${counter ? `-${counter}` : ""}-${random}`;
		this.registerUsedId(id);
		return id;
	}

	static generateTaskId(prefix = "task"): string {
		return this.generateId("task", prefix);
	}

	static generateProjectId(): string {
		return this.generateId("project");
	}

	static generateGroupId(): string {
		return this.generateId("group");
	}

	static generatePlanId(): string {
		return this.generateId("plan");
	}

	static generateMemoryId(): string {
		return this.generateId("memory");
	}

	static generateStepId(): string {
		return this.generateId("step");
	}

	static registerUsedId(id: string): void {
		this.usedIds.add(id);
	}

	static isIdUsed(id: string): boolean {
		return this.usedIds.has(id);
	}

	static reset(): void {
		this.taskCounter = 0;
		this.projectCounter = 0;
		this.usedIds.clear();
	}
}

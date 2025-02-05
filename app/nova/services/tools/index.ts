interface Tool {
	name: string;
	description: string;
	execute: (params: any) => Promise<any>;
	validateParams: (params: any) => boolean;
}

class ToolRegistryImpl {
	private tools: Map<string, Tool>;

	constructor() {
		this.tools = new Map<string, Tool>();
	}

	register(tool: Tool): void {
		this.tools.set(tool.name, tool);
	}

	get(name: string): Tool | undefined {
		return this.tools.get(name);
	}

	list(): Tool[] {
		return Array.from(this.tools.values());
	}

	async execute(name: string, params: any): Promise<any> {
		const tool = this.get(name);
		if (!tool) throw new Error(`Tool ${name} not found`);
		if (!tool.validateParams(params))
			throw new Error(`Invalid params for tool ${name}`);
		return await tool.execute(params);
	}
}

export interface ToolRegistry {
	register: (tool: Tool) => void;
	get: (name: string) => Tool | undefined;
	list: () => Tool[];
	execute: (name: string, params: any) => Promise<any>;
}

const toolRegistry: ToolRegistry = new ToolRegistryImpl();

export default toolRegistry;

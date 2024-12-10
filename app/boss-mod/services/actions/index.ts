import { type ActionNode } from "@/app/boss-mod/types";
import toolRegistry from "../tools";

export async function executeAction(action: ActionNode) {
	// ... 其他执行逻辑

	if (action.type === "use_tool" && action.metadata?.functionCall) {
		const { name, arguments: params } = action.metadata.functionCall;
		try {
			const result = await toolRegistry.execute(name, params);
			return {
				...action,
				status: "completed",
				metadata: {
					...action.metadata,
					result,
				},
			};
		} catch (error) {
			return {
				...action,
				status: "failed",
				metadata: {
					...action.metadata,
					error: error instanceof Error ? error.message : "Unknown error",
				},
			};
		}
	}

	// ... 其他执行逻辑
}

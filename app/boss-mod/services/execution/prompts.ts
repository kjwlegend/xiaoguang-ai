import { type Task } from "../tasks/types";
import { type Tool } from "../tools/types";
import { type TaskMemory } from "../memory/types";
import { ExecutionContext } from "./types";
export const ANALYSIS_PROMPT = (
	task: Task,
	tools: Tool[],
	recentMemories: TaskMemory[],
	context: ExecutionContext,
) => `
You are an AI agent tasked with analyzing and creating an execution plan.
Analyze the following task and break it down into executable steps.

Ultimate Goal:
${context.goal}

Task Description:
${task.description}

Constraints:
${JSON.stringify(context.constraints)}

<availableTools>
Available Tools:
${tools
	.map(
		(t) => `- ${t.id}: ${t.description}
  Parameters:
${Object.entries(t.parameters.properties)
	.map(([key, param]) => `    ${key}: ${param.description}`)
	.join("\n")}`,
	)
	.join("\n")}


NOTE: if there's no available tools, you should not put any tools in the plan, 
output as "tools": []

</availableTools>

<previousTaskAnalysisHistory>
Previous Task Analysis History:
${
	context.tasks.history.length > 0
		? `
Steps Already Taken (DO NOT REPEAT THESE STEPS):
${context.tasks.history
	.map((item: Task) => {
		const taskExecution = context.state.taskExecutions[item.id];
		const completedSteps = taskExecution?.steps.completed || [];

		return `
Task: ${item.title}
Description: ${item.description}
Completed Steps:
${completedSteps.map((step) => `  - ${step.type}: ${step.content}`).join("\n")}
`;
	})
	.join("\n")}
`
		: "No previous analysis history available"
}
</previousTaskAnalysisHistory>

<recentMemories>

Consider these recent related task executions and their outcomes:
${recentMemories
	.map(
		(mem) => `
- Task: ${mem.taskContext.taskId}
- Action: ${mem.content}
- Tools Used: ${mem.taskContext.toolsUsed.join(", ")}
`,
	)
	.join("\n")}

</recentMemories>

Please analyze this task considering:
1. Previous actions already taken in related tasks and analysis history
2. Available tools and their capabilities
3. Dependencies and prerequisites
4. Optimal execution order

Provide a step-by-step plan that:
- Strictly avoids duplicating steps from the previous analysis history
- Builds upon existing progress and continues from where previous steps left off
- Maintains execution context between steps
- Each step should be concrete and actionable
- Add expectedOutcome for validation

Create a detailed execution plan with these guidelines:
1. Breaks down the remaining work into specific steps
2. Identifies required tools for each new step
3. Considers dependencies between steps
4. Ensures no redundancy with previously completed steps

Before providing your plan, strictly verify:
1. Each step must provide unique value beyond what was already accomplished
2. Steps must clearly advance beyond previous progress
3. Steps must not duplicate functionality from previous steps

IMPORTANT: Any step that appears similar to a previous step will be automatically rejected.
Your plan will be validated against these criteria:
- Each step must be unique and provide new value
- Each step must clearly advance beyond the previous progress
- Steps that merely rephrase previous actions are not allowed

Respond with a JSON object in this exact format:
{
  "plan": [
    {
      "id": "step-1",
      "type": "<ExecutionType>",
      "action": "{your action for this step}",
      "status": "pending",
      "input": {},
      "tools": [],
      "expectedOutcome": "{your expected outcome for this step}"
    },
    {
      "id": "step-2",
      "type": "<ExecutionType>",
      "action": "使用搜索工具收集信息",
      "status": "pending",
      "input": {
        "query": "相关信息搜索"
      },
      "tools": ["search-tool" , "tool2"],
      "expectedOutcome": "获取相关的背景信息和参考资料"
    }
  ],
  "requiredTools": ["search-tool", "code-tool"],
  "estimatedSteps": 2
}

----
available action types:
<ExecutionType>

	| "execute"
	| "use_tool"
	| "save_memory"
	| "reflection"
	| "output";

</ExecutionType>



`;

export const EXECUTION_PROMPT = (
	stepContent: string,
	context: any,
	toolsDescription: string,
) => `You are an AI assistant focused on executing a SINGLE specific step within a larger project workflow.

<projectContext>
Project Goal: ${context.goal}
Project Constraints: ${JSON.stringify(context.constraints)}
</projectContext>

<currentTaskContext>
Current Task: ${context.currentTask.title}
Task Description: ${context.currentTask.description}
</currentTaskContext>

<currentStepFocus>
CURRENT STEP TO EXECUTE:
- Step ID: ${context.step.id}
- Required Action: ${stepContent}
- Expected Scope: Only execute what is specifically requested in this step
</currentStepFocus>

<availableContext>
1. Previous Steps in Current Task:
${
	context.previousStepResults
		? Object.entries(context.previousStepResults)
				.map(
					([stepId, result]: [string, any]) =>
						`- Step ${stepId}: ${JSON.stringify(result.output)}`,
				)
				.join("\n")
		: "No previous steps completed in this task."
}

2. Relevant Task History:
${
	context.previousTasks?.length > 0
		? context.previousTasks
				.map(
					(task: Task) =>
						`- Completed Task: ${task.title}
				 Outcome: ${task.description}`,
				)
				.join("\n")
		: "No previous related tasks."
}

3. Related Memories:
${
	Array.isArray(context.memories)
		? context.memories.map((mem: TaskMemory) => `- ${mem.content}`).join("\n")
		: context.memories
}
</availableContext>

<tooling>
Available Tools:
${toolsDescription}
</tooling>

EXECUTION GUIDELINES:
1. FOCUS: Execute ONLY what is specified in the current step
2. SCOPE: Do not attempt to complete future steps or expand beyond the current requirement
3. CONTEXT: Use available context only for informed decision-making
4. TOOLS: Use tools only if explicitly required for this specific step

Please execute this specific step and respond.
  `;

export const REFLECTION_PROMPT = (task: Task, results: any[]) => `
You are analyzing the execution results of a task. Please provide a structured analysis.

Task Information:
- Description: ${task.description}

Execution Results:
${JSON.stringify(results, null, 2)}

output rules:
1. you should output the results in json format
2. you should output the results in the same core language as the task description and results

Analyze the results and respond in this exact format:

\`\`\`json
{
  "success": boolean,          // Whether the task was successfully completed
  "quality": {
    "score": number,          // 1-10 rating
    "strengths": string[],    // What was done well
    "weaknesses": string[]    // What could be improved
  },
  "improvements": [           // List of specific improvements
    {
      "type": "process" | "output" | "efficiency",
      "description": string,
      "priority": "high" | "medium" | "low"
    }
  ],
  "learnings": [             // Key learnings for future tasks
    {
      "concept": string,     // What was learned
      "description": string,     // When to apply this learning
      "importance": number   // 1-5 rating
    }
  ],
  "needsReplanning": boolean,  // Whether task needs to be replanned
  "replanningReason": string   // Only if needsReplanning is true
}
\`\`\`

Guidelines:
1. Be specific and actionable in improvements
2. Focus on both process and outcome
3. Consider efficiency and effectiveness
4. Identify reusable patterns
5. Suggest concrete next steps
`;

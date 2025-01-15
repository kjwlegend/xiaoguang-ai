import { type Task } from "../tasks/types";
import { type Tool } from "../tools/types";
import { type TaskMemory } from "../../types";
import { type TaskAnalysisHistory } from "./types";
export const ANALYSIS_PROMPT = (
	task: Task,
	tools: Tool[],
	recentMemories: TaskMemory[],
	taskAnalysisHistory?: TaskAnalysisHistory,
) => `
You are an AI agent tasked with analyzing and creating an execution plan.
Analyze the following task and break it down into executable steps.


Task Description:
${task.description}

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
	taskAnalysisHistory
		? `
Goal: ${taskAnalysisHistory.goal}
Steps Already Taken (DO NOT REPEAT THESE STEPS):
${taskAnalysisHistory.steps
	.map(
		(step, i) => `
${i + 1}. ${step.content}
   Type: ${step.type}
   Tools Used: ${step.tools?.join(", ") || "none"}
`,
	)
	.join("")}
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
	action: string,
	context: string,
	toolsDescription: string,
) => `
You are an AI agent executing a specific step in a task. Here's your context:

${context}

Current Action: ${action}

Available Tools:
${toolsDescription}

Your task is to:
1. Analyze the current step and context
2. Determine if any tools are needed
3. Execute the step using appropriate tools or provide a response
4. Ensure the output aligns with the overall goal

If using tools:
- Choose the most appropriate tool
- Provide precise parameters
- Consider previous results and memory

If providing a response:
- Be specific and actionable
- Reference relevant memories
- Align with the goal

Respond with either:
1. A tool call with appropriate parameters
2. A detailed text response explaining the step completion
`;

export const REFLECTION_PROMPT = (task: Task, results: any[]) => `
You are analyzing the execution results of a task. Please provide a structured analysis.

Task Information:
- Description: ${task.description}
- Type: ${task.metadata?.type || "general"}
- Domain: ${task.metadata?.domain || "general"}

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
      "context": string,     // When to apply this learning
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

import { type PlanningPrompt } from "./types";

export function generatePrompt(params: PlanningPrompt): string {
	return `
作为一个专业的技术规划助手，请帮助分析和规划以下目标：

目标：
${params.goal}

${params.context ? `上下文：\n${params.context}\n` : ""}

${params.constraints ? `约束条件：\n${params.constraints.join("\n")}\n` : ""}

请提供：
1. 任务分解：将目标分解为具体的任务组和子任务
2. 依赖关系：分析任务之间的依赖关系
3. 任务优先级：为每个任务设置合理的优先级

输出格式：
{
  "taskGroups": [
    {
      "id": "string",
      "title": "string",
      "description": "string",
      "tasks": [
        {
          "id": "string",
          "title": "string",
          "description": "string",
          "priority": number,
          "dependencies": []
        }
      ]
    }
  ]
}

${params.examples ? `参考示例：\n${params.examples.join("\n")}\n` : ""}
`;
}

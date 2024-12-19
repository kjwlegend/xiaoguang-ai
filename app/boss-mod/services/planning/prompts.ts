interface PromptParams {
	goal: string;
	context?: string;
	constraints?: string[];
	examples?: string[];
}
import { type PlanningResult } from "@/app/boss-mod/types";

export function generatePrompt(params: PromptParams): string {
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

rules for taskSummary:
1. 任务总结应该简洁明了，不超过10个单词
2. 不使用特殊符号
3. 不使用中文标点符号
4. 他将用作文件名，所以不要使用空格, 尽可能精简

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
  ],
  "taskSummary": "string | no more than 10 words summary of the task goal"
}

${params.examples ? `参考示例：\n${params.examples.join("\n")}\n` : ""}
`;
}

export function generateReflectionPrompt(plan: PlanningResult): string {
	return `作为一个专业的技术规划评审，请对以下项目计划进行深入分析和反思：

计划内容：
${JSON.stringify(plan, null, 2)}

请从以下几个方面进行分析：

1. 任务依赖关系是否合理
3. 任务粒度是否适中
4. 是否覆盖所有必要环节
5. 整体复杂度是否可控

输出格式：
{
"issues": [
  {
    "type": "dependency|estimation|coverage|complexity",
    "severity": "low|medium|high",
    "description": "string",
    "relatedTasks": ["taskId"]
  }
],
"suggestions": [
  {
    "type": "split|merge|reorder|reestimate",
    "description": "string",
    "tasks": ["taskId"],
    "suggestion": "string"
  }
],
"confidence": number
}

请确保分析深入且建议具有可操作性。`;
}

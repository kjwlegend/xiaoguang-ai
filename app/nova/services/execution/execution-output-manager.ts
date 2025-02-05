import { OutputService } from "../output/types";
import { FileType } from "../storage/types";
import { Task } from "../tasks/types";
import { ExecutionResult, ReflectionResult, ExecutionStep } from "./types";

interface OutputGenerationOptions {
	format?: FileType;
	includeMetrics?: boolean;
	includeDiagnostics?: boolean;
}

export class ExecutionOutputManager {
	constructor(private outputService: OutputService) {}

	async generateFinalOutput(
		goal: string,
		task: Task,
		result: ExecutionResult,
		reflection: ReflectionResult,
		options: OutputGenerationOptions = { format: "document" },
	): Promise<void> {
		try {
			// 1. 生成执行摘要
			const summary = this.generateExecutionSummary(task, result, reflection);

			// 2. 生成详细报告
			const report = this.generateDetailedReport(
				task,
				result,
				reflection,
				options,
			);

			// 3. 保存输出文件
			await this.saveOutputFiles(goal, task.id, {
				summary,
				report,
				result,
				reflection,
			});

			// 4. 更新任务输出状态
			await this.updateTaskOutputStatus(task, result.success);
		} catch (error) {
			console.error(
				"[ExecutionOutputManager] Failed to generate output:",
				error,
			);
			throw new Error(
				`Output generation failed: ${error instanceof Error ? error.message : String(error)}`,
			);
		}
	}

	async handleStepOutput(
		task: Task,
		step: ExecutionStep,
		result: any,
		options: OutputGenerationOptions = {},
	): Promise<void> {
		const stepOutput = this.formatStepOutput(step, result, options);

		await this.outputService.handleFileOperation({
			operation: "append",
			path: `${task.id}/steps/${step.id}.md`,
			content: stepOutput,
			metadata: {
				taskId: task.id,
				stepId: step.id,
				timestamp: new Date().toISOString(),
			},
		});
	}

	private generateExecutionSummary(
		task: Task,
		result: ExecutionResult,
		reflection: ReflectionResult,
	): string {
		return `# Execution Summary for Task: ${task.title}

## Overview
- Status: ${result.success ? "✅ Successful" : "❌ Failed"}


## Key Results
${this.formatResults(result.output)}

## Reflection
${reflection.summary || "No summary available"}

### Strengths
${reflection.quality.strengths.map((s) => `- ${s}`).join("\n")}

### Areas for Improvement
${reflection.quality.weaknesses.map((w) => `- ${w}`).join("\n")}

### Key Learnings
${reflection.learnings.map((l) => `- **${l.concept}**: ${l.description}`).join("\n")}
`;
	}

	private generateDetailedReport(
		task: Task,
		result: ExecutionResult,
		reflection: ReflectionResult,
		options: OutputGenerationOptions,
	): string {
		const sections = [
			this.generateHeaderSection(task),
			this.generateExecutionSection(result),
			this.generateReflectionSection(reflection),
		];

		if (options.includeDiagnostics) {
			sections.push(this.generateDiagnosticsSection(task, result));
		}

		return sections.join("\n\n");
	}

	private formatStepOutput(
		step: ExecutionStep,
		result: any,
		options: OutputGenerationOptions,
	): string {
		return `## Step: ${step.id}

### Description
${step.content}

### Execution Details
- Type: ${step.type}
- Tools: ${step.tools?.join(", ") || "None"}
- Status: ${result.success ? "Success" : "Failed"}

### Result
\`\`\`json
${JSON.stringify(result.output || result.error, null, 2)}
\`\`\`

${result.error ? `### Error\n\`\`\`\n${result.error}\n\`\`\`` : ""}
`;
	}

	private async saveOutputFiles(
		goal: string,
		taskId: string,
		data: {
			summary: string;
			report: string;
			result: ExecutionResult;
			reflection: ReflectionResult;
		},
	): Promise<void> {
		const baseDir = `${goal}/${taskId}/`;

		// 保存摘要
		await this.outputService.handleFileOperation({
			operation: "create",
			path: `${baseDir}/summary.md`,
			content: data.summary,
		});

		// 保存详细报告
		await this.outputService.handleFileOperation({
			operation: "create",
			path: `${baseDir}/report.md`,
			content: data.report,
		});

		// // 保存原始结果
		// await this.outputService.handleFileOperation({
		// 	operation: "create",
		// 	path: `${baseDir}/result.json`,
		// 	content: JSON.stringify(data.result, null, 2),
		// });

		// // 保存反思数据
		// await this.outputService.handleFileOperation({
		// 	operation: "create",
		// 	path: `${baseDir}/reflection.json`,
		// 	content: JSON.stringify(data.reflection, null, 2),
		// });
	}

	private async updateTaskOutputStatus(
		task: Task,
		success: boolean,
	): Promise<void> {
		// 实现任务输出状态更新逻辑
	}

	private generateHeaderSection(task: Task): string {
		return `# Detailed Execution Report
## Task Information
- ID: ${task.id}
- Title: ${task.title}
- Type: ${task.type}
- Created: ${new Date(task.metadata?.createdAt || 0).toLocaleString()}`;
	}

	private generateExecutionSection(result: ExecutionResult): string {
		return `## Execution Details
### Overview
- Status: ${result.success ? "Successful" : "Failed"}
- Steps Completed: ${result.steps.length}

### Steps Summary
${result.steps
	.map((step, index) => {
		const stepOutput = result.output[index];
		return `
---
#### ${index + 1}. : ${step.content}
   Result: \n ${this.formatStepResult(stepOutput.output)}`;
	})
	.join("\n")}`;
	}

	private formatStepResult(result: any): string {
		if (!result) return "No result available";

		if (result.error) {
			return `❌ Error: ${result.error}`;
		}

		if (typeof result === "string") {
			return result;
		}

		if (typeof result === "object") {
			return JSON.stringify(result, null, 2)
				.split("\n")
				.map((line) => `    ${line}`) // 添加缩进
				.join("\n");
		}

		return String(result);
	}

	private generateReflectionSection(reflection: ReflectionResult): string {
		return `## Execution Reflection
### Quality Assessment
Score: ${reflection.quality.score}/10

### Strengths
${reflection.quality.strengths.map((s) => `- ${s}`).join("\n")}

### Weaknesses
${reflection.quality.weaknesses.map((w) => `- ${w}`).join("\n")}

### Improvements
${reflection.improvements
	.map((improvement) => {
		return Object.entries(improvement)
			.map(([key, value]) => `- **${key}**: ${value}`)
			.join("\n");
	})
	.join("\n")}

### Learnings
${reflection.learnings
	.map(
		(l) => `#### ${l.concept}
${l.description}
`,
	)
	.join("\n\n")}`;
	}

	private generateDiagnosticsSection(
		task: Task,
		result: ExecutionResult,
	): string {
		return `## Diagnostics
### Task Context
\`\`\`json
${JSON.stringify(task.metadata, null, 2)}
\`\`\`

### Execution Timeline
${result.steps
	.map(
		(step) => `
${new Date(step.metadata?.startTime || 0).toISOString()}: ${step.type} - ${step.content}`,
	)
	.join("\n")}`;
	}

	private formatResults(outputs: any[]): string {
		return outputs
			.map((output) => {
				if (typeof output === "string") {
					return `- ${output}`;
				}
				return `- ${JSON.stringify(output)}`;
			})
			.join("\n");
	}

	private formatDuration(ms: number): string {
		const seconds = Math.floor(ms / 1000);
		const minutes = Math.floor(seconds / 60);
		const hours = Math.floor(minutes / 60);

		if (hours > 0) {
			return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
		}
		if (minutes > 0) {
			return `${minutes}m ${seconds % 60}s`;
		}
		return `${seconds}s`;
	}
}

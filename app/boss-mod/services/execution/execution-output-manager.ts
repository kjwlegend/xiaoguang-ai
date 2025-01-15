import { OutputService } from "../output/types";
import { Task } from "../tasks/types";
import { ExecutionResult, ReflectionResult, ExecutionStep } from "./types";

interface OutputGenerationOptions {
	format?: "markdown" | "json" | "text";
	includeMetrics?: boolean;
	includeDiagnostics?: boolean;
}

export class ExecutionOutputManager {
	constructor(private outputService: OutputService) {}

	async generateFinalOutput(
		task: Task,
		result: ExecutionResult,
		reflection: ReflectionResult,
		options: OutputGenerationOptions = { format: "markdown" },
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
			await this.saveOutputFiles(task.id, {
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
- Duration: ${this.formatDuration(result.metrics.duration)}
- Tools Used: ${result.metrics.toolsUsed.join(", ")}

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
		taskId: string,
		data: {
			summary: string;
			report: string;
			result: ExecutionResult;
			reflection: ReflectionResult;
		},
	): Promise<void> {
		const timestamp = new Date().toISOString();
		const baseDir = `${taskId}/output`;

		// 保存摘要
		await this.outputService.handleFileOperation({
			operation: "create",
			path: `${baseDir}/summary.md`,
			content: data.summary,
			metadata: { timestamp, taskId, stepId: "summary" },
		});

		// 保存详细报告
		await this.outputService.handleFileOperation({
			operation: "create",
			path: `${baseDir}/report.md`,
			content: data.report,
			metadata: { timestamp, taskId, stepId: "report" },
		});

		// 保存原始结果
		await this.outputService.handleFileOperation({
			operation: "create",
			path: `${baseDir}/result.json`,
			content: JSON.stringify(data.result, null, 2),
			metadata: { timestamp, taskId, stepId: "result" },
		});

		// 保存反思数据
		await this.outputService.handleFileOperation({
			operation: "create",
			path: `${baseDir}/reflection.json`,
			content: JSON.stringify(data.reflection, null, 2),
			metadata: { timestamp, taskId, stepId: "reflection" },
		});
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
- Created: ${new Date(task.metadata.createdAt).toLocaleString()}`;
	}

	private generateExecutionSection(result: ExecutionResult): string {
		return `## Execution Details
### Overview
- Status: ${result.success ? "Successful" : "Failed"}
- Steps Completed: ${result.steps.length}
- Duration: ${this.formatDuration(result.metrics.duration)}

### Steps Summary
${result.steps
	.map(
		(step, index) => `
${index + 1}. ${step.type}: ${step.content} ${step.status === "completed" ? "✅" : "❌"}`,
	)
	.join("\n")}`;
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
${reflection.improvements.map((i) => `- ${i}`).join("\n")}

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

import { EventEmitter } from "events";
import { type Task } from "../tasks/types";
import { type ExecutionAgent } from "./agent";
import { type TaskQueue } from "../tasks/queue";
import { type ExecutionResult } from "./types";

interface SchedulerConfig {
	maxConcurrent: number; // 最大并发数
	retryLimit: number; // 最大重试次数
	retryDelay: number; // 重试延迟(ms)
}

interface ExecutionTask {
	task: Task;
	agent: ExecutionAgent;
	status: "running" | "completed" | "failed";
	attempts: number;
	result?: ExecutionResult;
	error?: Error;
}

export class ExecutionScheduler extends EventEmitter {
	private runningTasks = new Map<string, ExecutionTask>();
	private config: SchedulerConfig;

	constructor(
		private taskQueue: TaskQueue,
		private agentPool: ExecutionAgent[],
		config?: Partial<SchedulerConfig>,
	) {
		super();
		this.config = {
			maxConcurrent: 3,
			retryLimit: 3,
			retryDelay: 5000,
			...config,
		};
	}

	async start() {
		while (true) {
			await this.scheduleNextBatch();
			await new Promise((resolve) => setTimeout(resolve, 100)); // 防止过度循环
		}
	}

	private async scheduleNextBatch() {
		// 检查是否可以调度新任务
		if (this.runningTasks.size >= this.config.maxConcurrent) {
			return;
		}

		// 获取可执行的任务
		const executableTasks = await this.getExecutableTasks();
		if (executableTasks.length === 0) {
			return;
		}

		// 分配任务给空闲的 agent
		for (const task of executableTasks) {
			if (this.runningTasks.size >= this.config.maxConcurrent) {
				break;
			}

			const agent = this.getAvailableAgent();
			if (!agent) {
				break;
			}

			await this.executeTask(task, agent);
		}
	}

	private async executeTask(task: Task, agent: ExecutionAgent) {
		const executionTask: ExecutionTask = {
			task,
			agent,
			status: "running",
			attempts: 0,
		};

		this.runningTasks.set(task.id, executionTask);
		this.emit("taskStarted", { taskId: task.id, agent });

		try {
			const result = await agent.execute(task);
			const evaluation = await this.evaluateResult(task, result);

			if (evaluation.success) {
				await this.handleSuccess(task, result);
			} else {
				await this.handleFailure(task, new Error(evaluation.reason));
			}
		} catch (error) {
			await this.handleFailure(task, error as Error);
		}
	}

	private async evaluateResult(task: Task, result: ExecutionResult) {
		// 1. 基础评估
		const basicEvaluation = {
			success: result.success,
			reason: "",
			metrics: {
				completeness: 0,
				quality: 0,
				efficiency: 0,
			},
		};

		// 2. 目标完成度评估
		const goalEvaluation = await this.evaluateGoalCompletion(task, result);
		if (!goalEvaluation.success) {
			return {
				...basicEvaluation,
				success: false,
				reason: goalEvaluation.reason,
			};
		}

		// 3. 输出质量评估
		const qualityEvaluation = await this.evaluateOutputQuality(task, result);
		if (!qualityEvaluation.success) {
			return {
				...basicEvaluation,
				success: false,
				reason: qualityEvaluation.reason,
			};
		}

		return {
			success: true,
			metrics: {
				completeness: goalEvaluation.completeness,
				quality: qualityEvaluation.quality,
				efficiency:
					result.metrics.duration < task.metadata?.expectedDuration ? 1 : 0.8,
			},
		};
	}

	private async handleSuccess(task: Task, result: ExecutionResult) {
		const executionTask = this.runningTasks.get(task.id);
		if (!executionTask) return;

		executionTask.status = "completed";
		executionTask.result = result;
		this.runningTasks.delete(task.id);

		this.emit("taskCompleted", {
			taskId: task.id,
			result,
		});
	}

	private async handleFailure(task: Task, error: Error) {
		const executionTask = this.runningTasks.get(task.id);
		if (!executionTask) return;

		executionTask.attempts++;
		executionTask.error = error;

		if (executionTask.attempts < this.config.retryLimit) {
			// 重试
			await new Promise((resolve) =>
				setTimeout(resolve, this.config.retryDelay),
			);
			const agent = this.getAvailableAgent();
			if (agent) {
				await this.executeTask(task, agent);
			}
		} else {
			// 达到重试上限，需要重新规划
			executionTask.status = "failed";
			this.runningTasks.delete(task.id);

			this.emit("taskFailed", {
				taskId: task.id,
				error,
				needsReplanning: true,
			});
		}
	}

	private async evaluateGoalCompletion(task: Task, result: ExecutionResult) {
		// 实现目标完成度评估逻辑
		// 可以使用 LLM 来评估输出是否满足任务目标
		return {
			success: true,
			completeness: 0.9,
			reason: "",
		};
	}

	private async evaluateOutputQuality(task: Task, result: ExecutionResult) {
		// 实现输出质量评估逻辑
		// 可以基于预定义的质量标准或使用 LLM 来评估
		return {
			success: true,
			quality: 0.85,
			reason: "",
		};
	}

	private getAvailableAgent(): ExecutionAgent | undefined {
		// 简单的轮询策略
		return this.agentPool.find(
			(agent) =>
				!Array.from(this.runningTasks.values()).some(
					(task) => task.agent === agent,
				),
		);
	}

	private async getExecutableTasks(): Promise<Task[]> {
		const allTasks = this.taskQueue.tasks;
		return allTasks.filter((task) => {
			// 1. 任务未在执行中
			if (this.runningTasks.has(task.id)) {
				return false;
			}

			// 2. 检查依赖是否满足
			const dependencies = task.dependencies || [];
			return dependencies.every((depId) => {
				const depTask = allTasks.find((t) => t.id === depId);
				return depTask && depTask.status === "completed";
			});
		});
	}
}

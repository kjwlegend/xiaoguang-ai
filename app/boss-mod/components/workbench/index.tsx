"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlanningService } from "../../services/planning";
import { memoryService } from "../../services/memory";
import { ExecutionAgent } from "../../services/execution/agent";
import { TaskManager } from "../../services/tasks/manager";
import {
	ExecutionContext,
	type ExecutionResult,
} from "../../services/execution/types";
import { OpenAIService } from "../../../services/llm/service";
import { ExecutionStrategy } from "../../services/execution/types";
import {
	MemoryGraph,
	MemoryAnalytics,
	type TaskMemory,
} from "../../services/memory/types";
import { Task } from "../../services/tasks/types";
import { add } from "lodash";

// 定义输出类型
interface TestOutput {
	plan?: any;
	memories?: any[];
	executions?: ExecutionResult[];
	memory?: {
		storedMemory: TaskMemory;
		searchResults: {
			byDomain: TaskMemory[];
			byTags: TaskMemory[];
			byTaskType: TaskMemory[];
		};
		similarMemories: TaskMemory[];
		analytics: MemoryAnalytics;
		relatedConcepts: string[];
		memoryGraph: MemoryGraph;
	};
	execution?: {
		task: Task;
		result: ExecutionResult;
		context: ExecutionContext;
		metrics: {
			duration: number;
			toolsUsed: string[];
			memoryAccessed: number;
		};
	};
}

export function TestWorkbench() {
	const [input, setInput] = useState("");
	const [output, setOutput] = useState<TestOutput>({});
	const [logs, setLogs] = useState<string[]>([]);
	const [status, setStatus] = useState<"idle" | "running" | "error">("idle");

	// 添加日志
	const addLog = (message: string) => {
		setLogs((prev) => [...prev, `[${new Date().toISOString()}] ${message}`]);
	};

	// 测试完整工作流
	const testFullWorkflow = async () => {
		try {
			setStatus("running");
			addLog("开始完整工作流测试");

			// 1. 规划阶段
			addLog("1. 开始规划阶段");
			const planningService = new PlanningService(memoryService);
			const plan = await planningService.createPlan({
				goal: input,
				model: "gpt-4o",
			});
			addLog("规划完成");
			setOutput((prev) => ({ ...prev, plan }));
			const planJson = plan.taskGroups
				.map((group) => group.tasks.map((task) => task.title).join(", "))
				.join("\n");
			addLog(planJson);

			// 2. 记忆检索
			addLog("2. 开始记忆检索");
			const memories = await memoryService.searchMemories({
				domain: plan.taskGroups[0].tasks[0].groupId, // 使用 groupId 作为领域
				importance: 3,
			});
			addLog(`找到 ${memories.length} 条相关记忆`);
			setOutput((prev) => ({ ...prev, memories }));

			// 3. 执行阶段
			addLog("3. 开始执行阶段");
			const taskManager = new TaskManager();
			const executionAgent = new ExecutionAgent(memoryService);

			// 注册任务
			plan.taskGroups.forEach((group) => {
				group.tasks.forEach((task) => {
					taskManager.addTask(task);
				});
			});

			// 执行任务
			const executableTasks = taskManager.getExecutableTasks();
			for (const task of executableTasks) {
				addLog(`执行任务: ${task.title}`);
				const result = await executionAgent.execute(task);
				setOutput((prev) => ({
					...prev,
					executions: [...(prev?.executions || []), result],
				}));
				addLog(JSON.stringify(result.output, null, 2));
			}

			addLog("工作流测试完成");
			setStatus("idle");
		} catch (error: any) {
			addLog(`错误: ${error?.message || "未知错误"}`);
			setStatus("error");
		}
	};

	// 测试规划系统
	const testPlanning = async () => {
		try {
			setStatus("running");
			addLog("开始测试规划系统");

			const planningService = new PlanningService(memoryService);
			const plan = await planningService.createPlan({
				goal: input,
				model: "gpt-4o",
			});

			setOutput({ plan });
			addLog("规划系统测试完成");
			setStatus("idle");
		} catch (error) {
			addLog(`错误: ${error.message}`);
			setStatus("error");
		}
	};

	// 测试记忆系统
	const testMemory = async () => {
		try {
			setStatus("running");
			addLog("开始测试记忆系统");

			// 1. 创建测试记忆
			const testMemory: TaskMemory = {
				id: `mem-${Date.now()}`,
				type: "experience",
				content: "测试记忆内容: " + input,
				timestamp: new Date().toISOString(),
				taskContext: {
					taskId: "test-task",
					taskType: "test",
					problemDomain: "testing",
					toolsUsed: ["test-tool"],
				},
				relationships: {
					relatedTasks: [],
					dependencies: [],
					concepts: ["testing", "memory-system"],
				},
				metadata: {
					importance: 3,
					useCount: 0,
					lastAccessed: new Date().toISOString(),
					successRate: 1.0,
					tags: ["test", "memory"],
				},
			};

			// 2. 存储记忆
			addLog("存储测试记忆");
			await memoryService.storeMemory(testMemory);

			// 3. 测试记忆检索
			addLog("测试记忆检索");
			const results = await Promise.all([
				// 3.1 按领域检索
				memoryService.searchMemories({
					domain: "testing",
					importance: 3,
				}),
				// 3.2 按标签检索
				memoryService.searchMemories({
					tags: ["test"],
				}),
				// 3.3 按任务类型检索
				memoryService.searchMemories({
					taskType: "test",
				}),
			]);

			// 4. 测试相似记忆查找
			addLog("测试相似记忆查找");
			const similarMemories =
				await memoryService.findSimilarMemories(testMemory);

			// 5. 测试记忆分析
			addLog("测试记忆分析");
			const analytics = await memoryService.analyzeMemoryUsage(testMemory.id);

			// 6. 测试记忆关联
			addLog("测试记忆关联");
			const relatedConcepts = await memoryService.findRelatedConcepts(
				testMemory.id,
			);

			// 7. 测试���忆图谱
			addLog("测试记忆图谱");
			const memoryGraph = await memoryService.getMemoryGraph(testMemory.id);

			// 整合测试结果
			const memoryTestResults = {
				storedMemory: testMemory,
				searchResults: {
					byDomain: results[0],
					byTags: results[1],
					byTaskType: results[2],
				},
				similarMemories,
				analytics,
				relatedConcepts,
				memoryGraph,
			};

			setOutput({ memory: memoryTestResults });
			addLog(`记忆系统测试完成: 找到 ${results[0].length} 条相关记忆`);
			setStatus("idle");
		} catch (error: any) {
			addLog(`错误: ${error?.message || "未知错误"}`);
			setStatus("error");
		}
	};

	// 实现执行系统测试
	const testExecution = async () => {
		try {
			setStatus("running");
			addLog("开始测试执行系统");

			// 1. 创建测试任务
			const testTask: Task = {
				id: `task-${Date.now()}`,
				title: "测试任务",
				description: input || "测试执行系统的功能",
				status: "pending",
				priority: 1,
				dependencies: [],
				metadata: {
					type: "test",
					domain: "testing",
				},
			};

			// 2. 创建执行代理
			addLog("初始化执行代理");
			const executionAgent = new ExecutionAgent(memoryService);

			// 3. 执行任务
			addLog("开始执行任务");
			const result = await executionAgent.execute(testTask);

			addLog(JSON.stringify(result, null, 2));

			// 4. 获取执行上下文
			const context = executionAgent.getStatus();

			// 5. 计算执行指标
			const metrics = {
				duration: Date.now() - (context?.state.startTime || Date.now()),
				toolsUsed: Array.from(
					new Set(
						context?.state.results
							.filter((r) => r.toolUsed)
							.map((r) => r.toolUsed) || [],
					),
				),
				memoryAccessed: context?.memory.length || 0,
			};

			// 6. 整合执行结果
			const executionTestResults = {
				task: testTask,
				result,
				context: context!,
				metrics,
			};

			// 更新输出
			setOutput({ execution: executionTestResults });

			// 7. 记录执行统计
			addLog(`执行完成:`);
			addLog(`- 持续时间: ${metrics.duration}ms`);
			addLog(`- 使用工具: ${metrics.toolsUsed.join(", ") || "无"}`);
			addLog(`- 访问记忆: ${metrics.memoryAccessed} 条`);
			addLog(`- 执行步骤: ${result.steps.length} 步`);

			if (result.success) {
				addLog("执行成功");
			} else {
				addLog("执行失败");
			}

			setStatus("idle");
		} catch (error: any) {
			addLog(`错误: ${error?.message || "未知错误"}`);
			setStatus("error");
		}
	};

	return (
		<div className="container mx-auto flex space-y-4 p-4">
			<Card className="w-64 p-4">
				<h2 className="mb-4 text-lg font-semibold">测试工作台</h2>

				{/* 输入区域 */}
				<div className="space-y-2">
					<Textarea
						value={input}
						onChange={(e) => setInput(e.target.value)}
						placeholder="输入测试目标..."
						className="min-h-[100px]"
					/>
				</div>

				{/* 控制按钮 */}
				<div className="mt-4 flex flex-col space-y-2">
					<Button onClick={testFullWorkflow} disabled={status === "running"}>
						测试完整工作流
					</Button>
					<Button onClick={testPlanning} disabled={status === "running"}>
						测试规划系统
					</Button>
					<Button onClick={testMemory} disabled={status === "running"}>
						测试记忆系统
					</Button>
					<Button onClick={testExecution} disabled={status === "running"}>
						测试执行系统
					</Button>
				</div>
			</Card>

			{/* 输出区域 */}
			<Card className="flex-1 p-4">
				<Tabs defaultValue="output">
					<TabsList>
						<TabsTrigger value="output">测试输出</TabsTrigger>
						<TabsTrigger value="logs">执行日志</TabsTrigger>
					</TabsList>

					<TabsContent value="output">
						<ScrollArea className="scroll-y h-[800px]">
							<pre className="p-4 text-sm">
								{output ? JSON.stringify(output, null, 2) : "等待测试输出..."}
							</pre>
						</ScrollArea>
					</TabsContent>

					<TabsContent value="logs">
						<ScrollArea className="scroll-y h-[800px]">
							<div className="space-y-2 p-4">
								{logs.map((log, index) => (
									<div key={index} className="text-sm">
										{log}
									</div>
								))}
							</div>
						</ScrollArea>
					</TabsContent>
				</Tabs>
			</Card>
		</div>
	);
}

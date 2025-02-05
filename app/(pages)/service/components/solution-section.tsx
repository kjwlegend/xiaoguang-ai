"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import {
	FileText,
	MessageSquare,
	BarChart,
	BrainCircuit,
	Workflow,
	Database,
} from "lucide-react";

const solutions = [
	{
		icon: FileText,
		title: "智能文档处理",
		description: "自动化处理文档，提升效率500%",
		features: [
			"多语言文档翻译",
			"智能文档分类",
			"自动信息提取",
			"文档摘要生成",
		],
	},
	{
		icon: MessageSquare,
		title: "智能客服矩阵",
		description: "24/7全天候智能客服支持",
		features: ["多轮对话理解", "情感分析", "知识库对接", "多语言支持"],
	},
	{
		icon: BarChart,
		title: "数据分析决策",
		description: "深度分析业务数据，辅助决策",
		features: ["市场趋势分析", "竞品对比研究", "用户画像分析", "销售预测"],
	},
	{
		icon: BrainCircuit,
		title: "智能研发助手",
		description: "加速产品研发流程",
		features: ["代码智能补全", "Bug自动修复", "测试用例生成", "文档自动生成"],
	},
	{
		icon: Workflow,
		title: "流程自动化",
		description: "智能化业务流程",
		features: ["工作流自动化", "任务智能分发", "审批流程优化", "异常预警"],
	},
	{
		icon: Database,
		title: "数据治理",
		description: "全方位数据管理方案",
		features: ["数据清洗", "数据标准化", "数据质量监控", "数据安全管理"],
	},
];

export function SolutionSection() {
	return (
		<section className="relative py-20">
			<div className="absolute inset-0">
				<div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
				<div className="bg-grid-white/[0.02] absolute inset-0" />
			</div>

			<div className="container relative z-10">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.5 }}
					className="text-center"
				>
					<h2 className="text-3xl font-bold tracking-tight md:text-4xl">
						全方位{" "}
						<span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
							企业解决方案
						</span>
					</h2>
					<p className="mt-4 text-lg text-muted-foreground">
						覆盖企业核心业务场景，提供一站式AI解决方案
					</p>
				</motion.div>

				<div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
					{solutions.map((solution, index) => (
						<motion.div
							key={index}
							initial={{ opacity: 0, y: 20 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true }}
							transition={{ duration: 0.5, delay: index * 0.1 }}
						>
							<Card className="group relative overflow-hidden border-border/50 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm">
								<div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

								<div className="relative z-10 p-6">
									<div className="flex items-center gap-4">
										<div className="rounded-lg bg-blue-500/10 p-3">
											<solution.icon className="h-6 w-6 text-blue-500" />
										</div>
										<div>
											<h3 className="font-semibold">{solution.title}</h3>
											<p className="text-sm text-muted-foreground">
												{solution.description}
											</p>
										</div>
									</div>

									<ul className="mt-4 space-y-2">
										{solution.features.map((feature, fIndex) => (
											<li
												key={fIndex}
												className="flex items-center gap-2 text-sm text-muted-foreground"
											>
												<span className="h-1.5 w-1.5 rounded-full bg-blue-500/50" />
												{feature}
											</li>
										))}
									</ul>
								</div>
							</Card>
						</motion.div>
					))}
				</div>
			</div>

			{/* 装饰性光晕 */}
			<div className="absolute -left-20 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-blue-500/10 blur-[100px]" />
			<div className="absolute -right-20 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-purple-500/10 blur-[100px]" />
		</section>
	);
}

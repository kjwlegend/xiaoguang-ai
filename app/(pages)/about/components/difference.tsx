"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
	Brain,
	Network,
	GitBranch,
	Workflow,
	Users,
	Sparkles,
	ArrowRight,
	Bot,
	Cpu,
	MessageSquareCode,
	Settings2,
} from "lucide-react";

const differenceContent = [
	{
		title: "小光AI的",
		colorText: "与众不同",
		sections: [
			{
				title: "超级模型矩阵",
				subtitle: "多模型融合的智能调度系统",
				features: [
					{
						title: "全球顶尖模型支持",
						content:
							"接入 GPT-4、Gemini Pro、DeepSeek R1、Claude 3 等全球顶尖大语言模型",
						icon: Brain,
						stats: "5+ 顶级模型",
					},
					{
						title: "智能模型路由",
						content: "根据任务特点自动选择最优模型，平衡性能与成本",
						icon: Network,
						stats: "99.9% 可用性",
					},
				],
			},
			{
				title: "NOVA灵珑技术",
				subtitle: "突破性的思维链技术",
				features: [
					{
						title: "思维链爆炸式推理",
						content: "多维度思考，层层递进的逻辑推导，产生创新解决方案",
						icon: GitBranch,
						stats: "200% 推理深度",
					},
					{
						title: "智能工作流引擎",
						content: "可视化的工作流设计，多智能体协同作业",
						icon: Workflow,
						stats: "10x 效率提升",
					},
				],
			},
			{
				title: "智能体生态系统",
				subtitle: "300+ 专业调教的智能助手",
				features: [
					{
						title: "垂直领域专家",
						content: "覆盖金融、医疗、教育、法律等专业领域的定制智能体",
						icon: Users,
						stats: "20+ 专业领域",
					},
					{
						title: "持续优化进化",
						content: "专业提示词工程团队持续调教，基于真实场景迭代改进",
						icon: Sparkles,
						stats: "每周更新",
					},
				],
			},
		],
	},
];

const comparisonData = [
	{
		traditional: "单一模型调用",
		nova: "多模型智能协同",
		traditionalIcon: Bot,
		novaIcon: Network,
	},
	{
		traditional: "简单的问答模式",
		nova: "深度思维链推理",
		traditionalIcon: MessageSquareCode,
		novaIcon: Brain,
	},
	{
		traditional: "通用角色预设",
		nova: "专业领域定制",
		traditionalIcon: Settings2,
		novaIcon: Users,
	},
	{
		traditional: "固定的对话流程",
		nova: "灵活的工作流引擎",
		traditionalIcon: Cpu,
		novaIcon: Workflow,
	},
];

export function DifferentFromOthersSection() {
	return (
		<section className="relative py-20">
			{/* 背景装饰 */}
			<div className="absolute inset-0">
				<div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
				<div className="bg-grid-white/[0.02] absolute inset-0" />
			</div>

			<div className="container relative z-10">
				{differenceContent.map((content, index) => (
					<div key={index} className="space-y-16">
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true }}
							transition={{ duration: 0.5 }}
							className="text-center"
						>
							<h2 className="text-3xl font-bold tracking-tight md:text-4xl">
								{content.title}{" "}
								<span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
									{content.colorText}
								</span>
							</h2>
						</motion.div>

						{content.sections.map((section, sectionIndex) => (
							<motion.div
								key={sectionIndex}
								initial={{ opacity: 0, y: 20 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true }}
								transition={{ duration: 0.5, delay: sectionIndex * 0.1 }}
								className="space-y-6"
							>
								<div className="text-center">
									<h3 className="text-2xl font-semibold">{section.title}</h3>
									<p className="mt-2 text-muted-foreground">
										{section.subtitle}
									</p>
								</div>

								<div className="grid gap-6 md:grid-cols-2">
									{section.features.map((feature, featureIndex) => (
										<Card
											key={featureIndex}
											className="group relative overflow-hidden border-border/50 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm transition-all duration-300"
										>
											<div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

											<div className="relative z-10 p-6">
												<div className="flex items-center gap-4">
													<div className="rounded-lg bg-gradient-to-br from-blue-500/10 to-purple-500/10 p-3 transition-colors duration-300 group-hover:from-blue-500/20 group-hover:to-purple-500/20">
														<feature.icon className="h-6 w-6 text-blue-500" />
													</div>
													<div>
														<h4 className="font-semibold">{feature.title}</h4>
														<p className="text-sm text-blue-500">
															{feature.stats}
														</p>
													</div>
												</div>
												<p className="mt-4 text-muted-foreground">
													{feature.content}
												</p>
											</div>
										</Card>
									))}
								</div>
							</motion.div>
						))}

						<div className="mt-20 space-y-8">
							<div className="text-center">
								<h3 className="text-2xl font-semibold">
									传统AI vs 小光NOVA技术
								</h3>
							</div>

							<div className="grid gap-4">
								{comparisonData.map((item, index) => (
									<motion.div
										key={index}
										initial={{ opacity: 0, y: 20 }}
										whileInView={{ opacity: 1, y: 0 }}
										viewport={{ once: true }}
										transition={{ duration: 0.5, delay: index * 0.1 }}
										className="group relative grid grid-cols-[1fr,auto,1fr] items-center gap-4 rounded-lg border border-border/50 bg-gradient-to-br from-background/80 to-background/40 p-4 backdrop-blur-sm"
									>
										<div className="flex items-center gap-3">
											<div className="rounded-lg bg-red-500/10 p-2">
												<item.traditionalIcon className="h-5 w-5 text-red-500" />
											</div>
											<span className="text-muted-foreground">
												{item.traditional}
											</span>
										</div>

										<div className="flex h-8 w-8 items-center justify-center rounded-full bg-border/50">
											<ArrowRight className="h-4 w-4" />
										</div>

										<div className="flex items-center gap-3">
											<div className="rounded-lg bg-blue-500/10 p-2">
												<item.novaIcon className="h-5 w-5 text-blue-500" />
											</div>
											<span className="font-medium text-blue-500">
												{item.nova}
											</span>
										</div>
									</motion.div>
								))}
							</div>
						</div>
					</div>
				))}
			</div>

			{/* 装饰性光晕 */}
			<div className="absolute -left-20 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-blue-500/10 blur-[100px]" />
			<div className="absolute -right-20 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-purple-500/10 blur-[100px]" />
		</section>
	);
}

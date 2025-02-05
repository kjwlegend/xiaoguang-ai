"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
	Brain,
	Settings,
	RefreshCcw,
	Network,
	Workflow,
	Boxes,
	Clock,
	Shield,
	Webhook,
} from "lucide-react";

const whyChooseUsContent = {
	title: "为什么选择",
	colorText: "小光AI?",
	advantages: [
		{
			title: "智能体生态",
			subtitle: "丰富的专业智能体系统",
			image: "/assets/personal-01.webp",
			features: [
				{
					icon: Brain,
					title: "深度学习能力",
					description: "基于NOVA灵珑技术，具备深度学习和持续进化能力",
				},
				{
					icon: Settings,
					title: "场景定制化",
					description: "针对不同行业和场景，提供定制化的解决方案",
				},
				{
					icon: RefreshCcw,
					title: "持续迭代更新",
					description: "每周更新迭代，持续优化模型表现",
				},
			],
		},
		{
			title: "技术创新",
			subtitle: "突破性的AI技术架构",
			image: "/assets/personal-02.webp",
			features: [
				{
					icon: Network,
					title: "思维链技术",
					description: "独特的思维链爆炸技术，实现深度推理和创新思考",
				},
				{
					icon: Boxes,
					title: "多模型协同",
					description: "多个顶级模型协同工作，优势互补",
				},
				{
					icon: Workflow,
					title: "工作流引擎",
					description: "灵活的工作流配置，支持复杂场景应用",
				},
			],
		},
		{
			title: "专业服务",
			subtitle: "全方位的服务保障",
			image: "/assets/personal-03.webp",
			features: [
				{
					icon: Clock,
					title: "7×24小时支持",
					description: "专业的技术支持团队，随时解答您的问题",
				},
				{
					icon: Shield,
					title: "数据安全",
					description: "企业级数据安全保障，确保信息安全",
				},
				{
					icon: Webhook,
					title: "API集成",
					description: "丰富的API接口，便捷的系统集成能力",
				},
			],
		},
	],
};

// 添加动画效果配置
const animations = {
	heroImage: {
		initial: { opacity: 0, y: 20 },
		animate: { opacity: 1, y: 0 },
		transition: { duration: 0.8 },
	},
	stats: {
		initial: { scale: 0.9, opacity: 0 },
		animate: { scale: 1, opacity: 1 },
		transition: { duration: 0.5, staggerChildren: 0.1 },
	},
};

export function WhyChooseUsSection() {
	return (
		<section className="relative py-20">
			{/* 背景装饰 */}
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
						{whyChooseUsContent.title}{" "}
						<span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
							{whyChooseUsContent.colorText}
						</span>
					</h2>
				</motion.div>

				<div className="mt-16 space-y-20">
					{whyChooseUsContent.advantages.map((advantage, index) => (
						<motion.div
							key={index}
							initial={{ opacity: 0, y: 20 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true }}
							transition={{ duration: 0.5 }}
						>
							<div className="flex flex-col gap-12 lg:flex-row lg:items-center lg:gap-16">
								<motion.div
									className={`flex-1 ${
										index % 2 === 0 ? "lg:order-1" : "lg:order-2"
									}`}
									initial={{ opacity: 0, x: index % 2 === 0 ? 20 : -20 }}
									whileInView={{ opacity: 1, x: 0 }}
									viewport={{ once: true }}
									transition={{ duration: 0.5, delay: 0.2 }}
								>
									<div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
										<div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-500/20" />
										<img
											src={advantage.image}
											alt={advantage.title}
											className="h-full w-full object-cover"
										/>
									</div>
								</motion.div>

								<div
									className={`flex-1 space-y-8 ${
										index % 2 === 0 ? "lg:order-2" : "lg:order-1"
									}`}
								>
									<div>
										<h3 className="text-2xl font-semibold">
											{advantage.title}
										</h3>
										<p className="mt-2 text-muted-foreground">
											{advantage.subtitle}
										</p>
									</div>

									<div className="grid gap-6">
										{advantage.features.map((feature, fIndex) => (
											<Card
												key={fIndex}
												className="group relative overflow-hidden border-border/50 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm transition-all duration-300"
											>
												<div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

												<div className="relative z-10 p-6">
													<div className="flex items-center gap-4">
														<div className="rounded-lg bg-gradient-to-br from-blue-500/10 to-purple-500/10 p-3 transition-colors duration-300 group-hover:from-blue-500/20 group-hover:to-purple-500/20">
															<feature.icon className="h-5 w-5 text-blue-500" />
														</div>
														<div>
															<h4 className="font-semibold">{feature.title}</h4>
															<p className="mt-1 text-sm text-muted-foreground">
																{feature.description}
															</p>
														</div>
													</div>
												</div>
											</Card>
										))}
									</div>
								</div>
							</div>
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

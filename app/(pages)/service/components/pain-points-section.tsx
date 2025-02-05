"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { AlertCircle, BrainCircuit, Clock, DollarSign } from "lucide-react";

const painPoints = [
	{
		icon: Clock,
		title: "效率低下",
		description: "传统方案耗时耗力，人工处理效率低下",
		image: "/assets/personal-01.webp",
	},
	{
		icon: DollarSign,
		title: "成本高昂",
		description: "人工智能应用门槛高，实施成本大",
		image: "/assets/personal-02.webp",
	},
	{
		icon: AlertCircle,
		title: "准确率差",
		description: "AI模型质量参差不齐，准确率无法保证",
		image: "/assets/personal-03.webp",
	},
	{
		icon: BrainCircuit,
		title: "难以定制",
		description: "缺乏针对性解决方案，无法满足个性化需求",
		image: "/assets/personal-01.webp",
	},
];

export function PainPointsSection() {
	return (
		<section className="relative py-20">
			{/* 背景装饰 */}
			<div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background">
				<div className="bg-grid-white/[0.02] absolute inset-0" />
			</div>

			<div className="container relative z-10">
				<div className="flex flex-col items-center text-center">
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5 }}
						className="max-w-2xl"
					>
						<h2 className="text-3xl font-bold tracking-tight text-foreground dark:text-gray-100 md:text-4xl">
							企业在AI转型中遇到的
							<span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
								{" "}
								痛点难题
							</span>
						</h2>
						<p className="mt-4 text-lg text-muted-foreground dark:text-gray-300">
							我们深入了解企业在数字化转型过程中面临的挑战，提供针对性解决方案
						</p>
					</motion.div>

					<div className="mt-16 grid h-full gap-8 sm:grid-cols-2 lg:grid-cols-4">
						{painPoints.map((point, index) => (
							<motion.div
								key={index}
								initial={{ opacity: 0, y: 20 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true }}
								transition={{ duration: 0.5, delay: index * 0.1 }}
								className="h-full"
							>
								<Card className="group relative flex h-full flex-col overflow-hidden border-border/50 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm">
									{/* 背景图片 */}
									<div className="absolute inset-0 overflow-hidden">
										<Image
											src={point.image}
											alt={point.title}
											width={400}
											height={300}
											className="h-full w-full object-cover opacity-5 transition-all duration-500 group-hover:scale-110 group-hover:opacity-10"
										/>
									</div>

									<div className="relative z-10 flex h-full flex-col p-6">
										<div className="flex flex-1 flex-col items-center space-y-4">
											<div className="rounded-full bg-blue-500/10 p-3">
												<point.icon className="h-6 w-6 text-blue-500" />
											</div>
											<h3 className="text-xl font-semibold text-foreground dark:text-gray-100">
												{point.title}
											</h3>
											<p className="text-center text-sm text-muted-foreground dark:text-gray-300">
												{point.description}
											</p>
										</div>
									</div>

									{/* 悬浮效果装饰 */}
									<div className="absolute inset-0 border-2 border-blue-500/0 opacity-0 transition-all duration-500 group-hover:border-blue-500/20 group-hover:opacity-100" />
								</Card>
							</motion.div>
						))}
					</div>
				</div>

				{/* 装饰性光晕 */}
				<div className="absolute -left-20 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-blue-500/10 blur-[100px]" />
				<div className="absolute -right-20 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-purple-500/10 blur-[100px]" />
			</div>
		</section>
	);
}

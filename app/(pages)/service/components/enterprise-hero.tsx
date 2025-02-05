"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import {
	Shield,
	Server,
	Workflow,
	ArrowRight,
	CheckCircle,
} from "lucide-react";
import { useCallback } from "react";

const highlights = [
	{
		icon: Shield,
		title: "数据安全防护",
		description: "全链路加密，多重安全机制保障",
	},
	{
		icon: Server,
		title: "私有化部署",
		description: "支持本地化部署，数据物理隔离",
	},
	{
		icon: Workflow,
		title: "场景化定制",
		description: "深度适配业务场景，灵活配置",
	},
];

const features = [
	"一站式AI能力集成",
	"专属技术支持团队",
	"持续优化升级服务",
	"快速部署实施",
];

export function EnterpriseHero() {
	const router = useRouter();

	const scrollToElement = useCallback((elementId: string) => {
		const element = document.getElementById(elementId);
		if (element) {
			element.scrollIntoView({
				behavior: "smooth",
				block: "start",
			});
		}
	}, []);

	return (
		<section className="relative py-20">
			{/* 背景装饰 */}
			<div className="absolute inset-0">
				<div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
				<div className="bg-grid-white/[0.02] absolute inset-0" />
			</div>

			<div className="container relative z-10">
				<div className="grid gap-12 lg:grid-cols-2">
					<motion.div
						initial={{ opacity: 0, x: -20 }}
						whileInView={{ opacity: 1, x: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5 }}
						className="flex flex-col justify-center"
					>
						<h1 className="text-4xl font-bold tracking-tight md:text-6xl">
							企业级{" "}
							<span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
								AI解决方案
							</span>
						</h1>
						<p className="mt-6 text-xl text-muted-foreground">
							从战略规划到落地实施，助力企业完成AI数字化转型
						</p>

						<ul className="mt-8 grid gap-3">
							{features.map((feature, index) => (
								<li key={index} className="flex items-center gap-2">
									<CheckCircle className="h-5 w-5 text-blue-500" />
									<span>{feature}</span>
								</li>
							))}
						</ul>

						<div className="mt-8 flex flex-col gap-4 sm:flex-row">
							<Button
								size="lg"
								onClick={() => scrollToElement("consult-form")}
								className="bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg hover:from-blue-600 hover:to-purple-600"
							>
								预约咨询
								<ArrowRight className="ml-2 h-4 w-4" />
							</Button>
							<Button
								size="lg"
								variant="outline"
								onClick={() => scrollToElement("case-section")}
								className="border-blue-500/20 bg-background/50 backdrop-blur-sm hover:bg-blue-500/10"
							>
								查看案例
							</Button>
						</div>
					</motion.div>

					<motion.div
						initial={{ opacity: 0, x: 20 }}
						whileInView={{ opacity: 1, x: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5 }}
						className="relative"
					>
						<div className="absolute inset-0 bg-gradient-to-br from-blue-500/30 to-purple-500/30 blur-[100px]" />
						<div className="relative grid gap-6">
							{highlights.map((highlight, index) => (
								<motion.div
									key={index}
									initial={{ opacity: 0, y: 20 }}
									whileInView={{ opacity: 1, y: 0 }}
									viewport={{ once: true }}
									transition={{ duration: 0.5, delay: index * 0.1 }}
									className="group relative overflow-hidden rounded-2xl border border-border/50 bg-gradient-to-br from-background/80 to-background/40 p-6 backdrop-blur-sm"
								>
									<div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
									<div className="relative z-10 flex items-center gap-4">
										<div className="rounded-lg bg-blue-500/10 p-3">
											<highlight.icon className="h-6 w-6 text-blue-500" />
										</div>
										<div>
											<h3 className="font-semibold">{highlight.title}</h3>
											<p className="text-sm text-muted-foreground">
												{highlight.description}
											</p>
										</div>
									</div>
								</motion.div>
							))}
						</div>
					</motion.div>
				</div>
			</div>

			{/* 装饰性光晕 */}
			<div className="pointer-events-none absolute inset-x-0 top-0 -z-10">
				<div className="absolute left-[20%] top-0 h-[300px] w-[300px] rounded-full bg-blue-500/10 blur-[100px]" />
				<div className="absolute right-[20%] top-0 h-[300px] w-[300px] rounded-full bg-purple-500/10 blur-[100px]" />
			</div>
		</section>
	);
}

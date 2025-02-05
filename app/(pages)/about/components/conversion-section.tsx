"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
	UserPlus,
	LayoutTemplate,
	MessageSquare,
	Clock,
	CreditCard,
	XCircle,
	Timer,
	Users,
	ShieldCheck,
} from "lucide-react";

const conversionContent = {
	mainCTA: {
		title: "开启AI智能助手之旅",
		subtitle: "7天免费体验，无需信用卡",
		description: "加入10万+企业的智能化转型",
		benefits: [
			{
				icon: Clock,
				text: "7天免费试用",
			},
			{
				icon: CreditCard,
				text: "无需信用卡",
			},
			{
				icon: XCircle,
				text: "随时取消",
			},
		],
	},
	quickStart: {
		title: "三步开启智能助手",
		steps: [
			{
				number: "01",
				title: "注册账号",
				description: "1分钟完成注册",
				icon: UserPlus,
			},
			{
				number: "02",
				title: "选择助手",
				description: "海量助手任你选",
				icon: LayoutTemplate,
			},
			{
				number: "03",
				title: "开始对话",
				description: "立即体验AI助手",
				icon: MessageSquare,
			},
		],
	},

	trust: {
		title: "用户的信任是我们最大的动力",
		metrics: [
			{
				icon: ShieldCheck,
				number: "99.9%",
				label: "服务可用性",
			},
			{
				icon: Clock,
				number: "24/7",
				label: "技术支持",
			},
			{
				icon: ShieldCheck,
				number: "100%",
				label: "数据安全",
			},
		],
	},
};

export function ConversionSection() {
	const router = useRouter();

	return (
		<section className="relative py-20">
			{/* 背景装饰 */}
			<div className="absolute inset-0">
				<div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
				<div className="bg-grid-white/[0.02] absolute inset-0" />
			</div>

			<div className="container relative z-10">
				<div className="grid gap-12 lg:grid-cols-2">
					{/* 主要CTA */}
					<motion.div
						initial={{ opacity: 0, x: -20 }}
						whileInView={{ opacity: 1, x: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5 }}
						className="space-y-8"
					>
						<div className="space-y-4">
							<h2 className="text-3xl font-bold tracking-tight md:text-4xl">
								{conversionContent.mainCTA.title}
							</h2>
							<p className="text-xl text-muted-foreground">
								{conversionContent.mainCTA.subtitle}
							</p>
							<p className="text-lg text-muted-foreground">
								{conversionContent.mainCTA.description}
							</p>
						</div>

						<div className="flex flex-wrap gap-6">
							{conversionContent.mainCTA.benefits.map((benefit, index) => (
								<div
									key={index}
									className="flex items-center gap-2 text-muted-foreground"
								>
									<div className="rounded-lg bg-blue-500/10 p-2">
										<benefit.icon className="h-5 w-5 text-blue-500" />
									</div>
									<span>{benefit.text}</span>
								</div>
							))}
						</div>

						<div className="flex flex-col gap-4 sm:flex-row">
							<Button
								size="lg"
								onClick={() => router.push("/auth")}
								className="bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg hover:from-blue-600 hover:to-purple-600"
							>
								立即个人试用
							</Button>
							<Button
								size="lg"
								variant="outline"
								onClick={() => router.push("/service")}
								className="border-blue-500/20 bg-background/50 text-muted-foreground backdrop-blur-sm hover:bg-blue-500/10"
							>
								立即企业咨询
							</Button>
						</div>
					</motion.div>

					{/* 快速开始步骤 */}
					<motion.div
						initial={{ opacity: 0, x: 20 }}
						whileInView={{ opacity: 1, x: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5 }}
					>
						<Card className="group relative overflow-hidden border-border/50 bg-gradient-to-br from-background/80 to-background/40 p-6 backdrop-blur-sm">
							<div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

							<div className="relative z-10">
								<h3 className="text-xl font-semibold">
									{conversionContent.quickStart.title}
								</h3>
								<div className="mt-8 space-y-8">
									{conversionContent.quickStart.steps.map((step, index) => (
										<div key={index} className="flex items-start gap-4">
											<div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500 text-sm font-bold text-white">
												{step.number}
											</div>
											<div className="flex-1">
												<div className="flex items-center gap-3">
													<div className="rounded-lg bg-blue-500/10 p-2">
														<step.icon className="h-5 w-5 text-blue-500" />
													</div>
													<h4 className="font-semibold">{step.title}</h4>
												</div>
												<p className="mt-1 text-sm text-muted-foreground">
													{step.description}
												</p>
											</div>
										</div>
									))}
								</div>
							</div>
						</Card>
					</motion.div>
				</div>

				{/* 信任指标 */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.5 }}
					className="mt-16 text-center"
				>
					<h3 className="text-2xl font-semibold">
						{conversionContent.trust.title}
					</h3>
					<div className="mt-8 grid gap-8 sm:grid-cols-2 md:grid-cols-3">
						{conversionContent.trust.metrics.map((metric, index) => (
							<Card
								key={index}
								className="group relative overflow-hidden border-border/50 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm"
							>
								<div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

								<div className="relative z-10 p-6">
									<div className="mx-auto w-fit rounded-lg bg-blue-500/10 p-3">
										<metric.icon className="h-6 w-6 text-blue-500" />
									</div>
									<div className="mt-4 text-3xl font-bold text-blue-500">
										{metric.number}
									</div>
									<div className="mt-1 text-sm text-muted-foreground">
										{metric.label}
									</div>
								</div>
							</Card>
						))}
					</div>
				</motion.div>
			</div>

			{/* 装饰性光晕 */}
			<div className="absolute -left-20 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-blue-500/10 blur-[100px]" />
			<div className="absolute -right-20 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-purple-500/10 blur-[100px]" />
		</section>
	);
}

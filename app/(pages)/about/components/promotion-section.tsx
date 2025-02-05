"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, ShieldCheck, HeadphonesIcon, Check, Star } from "lucide-react";
import { cn } from "@/lib/utils";

const promotions = {
	limited: {
		title: "会员优惠",
		deadline: "2024-05-01",
		offers: [
			{
				name: "免费会员",
				price: "¥0/月",
				features: [
					"基础对话 200次/每日",
					"高级对话 5次/每日",
					"塔罗占卜 1次/每日",
					"基础客服支持",
				],
				tag: "永久免费",
				isFree: true,
			},
			{
				name: "黄金会员",
				original: "¥240/年",
				price: "¥180/年",
				features: [
					"基础对话 1000次/每日",
					"高级对话 30次/每日",
					"塔罗占卜 5次/每日",
					"标准客服支持",
				],
				tag: "限时75折",
				popular: true,
			},
			{
				name: "钻石会员",
				original: "¥600/年",
				price: "¥450/年",
				features: [
					"基础对话 无限次数",
					"高级对话 100次/每日",
					"塔罗占卜 10次/每日",
					"7×24专属支持",
					"优先体验新功能",
					"个性化定制",
				],
				tag: "限时75折",
			},
			{
				name: "企业版",
				price: "联系咨询",
				features: [
					"无限对话次数",
					"专属模型定制",
					"API集成支持",
					"专属客户成功经理",
					"企业级SLA保障",
					"数据隐私保护",
					"个性化培训服务",
				],
				tag: "企业定制",
				isEnterprise: true,
			},
		],
	},
	guarantee: {
		items: [
			{
				icon: Clock,
				title: "7天免费试用",
				description: "加群可直接领取黄金会员7天兑换码",
			},
			{
				icon: ShieldCheck,
				title: "30天退款保证",
				description: "如果不满意，无条件退款",
			},
			{
				icon: HeadphonesIcon,
				title: "专业服务",
				description: "配备专属客服支持",
			},
		],
	},
};

export function PromotionSection() {
	const router = useRouter();

	const handleAction = (isEnterprise?: boolean) => {
		if (isEnterprise) {
			router.push("/service");
		} else {
			router.push("/auth");
		}
	};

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
					<div className="inline-flex items-center gap-2">
						<h2 className="text-3xl font-bold tracking-tight md:text-4xl">
							心动不如{" "}
							<span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
								行动
							</span>
						</h2>
						<Badge variant="destructive" className="rounded-full">
							限时优惠
						</Badge>
					</div>
					<p className="mt-4 text-lg text-muted-foreground">
						立即开通，享受超值优惠
					</p>
				</motion.div>

				{/* 价格卡片 */}
				<div className="mt-16 grid gap-8 md:grid-cols-4">
					{promotions.limited.offers.map((offer, index) => (
						<motion.div
							key={index}
							initial={{ opacity: 0, y: 20 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true }}
							transition={{ duration: 0.5, delay: index * 0.1 }}
						>
							<Card
								className={cn(
									"group relative flex h-full flex-col overflow-hidden border-border/50 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm",
									offer.popular ? "border-blue-500/50" : "",
									offer.isFree ? "border-gray-500/50" : "",
								)}
							>
								{offer.popular && (
									<div className="absolute right-6 top-0 z-10">
										<div className="rounded-b-lg bg-blue-500 px-3 py-1 text-sm font-medium text-white">
											最受欢迎
										</div>
									</div>
								)}

								<div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

								<div className="relative z-10 flex h-full flex-col p-6">
									<div className="mb-8 space-y-4">
										<h3 className="text-2xl font-semibold">{offer.name}</h3>
										<div className="space-y-1">
											{!offer.isEnterprise && !offer.isFree && (
												<div className="text-sm text-muted-foreground line-through">
													{offer.original}
												</div>
											)}
											<div className="text-3xl font-bold text-blue-500">
												{offer.price}
											</div>
										</div>
										<Badge
											variant={
												offer.isEnterprise || offer.isFree
													? "outline"
													: "secondary"
											}
											className={cn(
												offer.isEnterprise && "border-blue-500/50",
												offer.isFree && "border-gray-500/50",
											)}
										>
											{offer.tag}
										</Badge>
									</div>

									<ul className="flex-1 space-y-4">
										{offer.features.map((feature, fIndex) => (
											<li key={fIndex} className="flex items-center gap-3">
												<div className="rounded-full bg-blue-500/10 p-1">
													<Check className="h-4 w-4 text-blue-500" />
												</div>
												<span className="text-muted-foreground">{feature}</span>
											</li>
										))}
									</ul>

									<div className="mt-8">
										<Button
											className={cn(
												"w-full",
												offer.isEnterprise
													? "border-blue-500/50 hover:bg-blue-500/10"
													: offer.isFree
														? "border-gray-500/50 hover:bg-gray-500/10"
														: "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg hover:from-blue-600 hover:to-purple-600",
											)}
											variant={
												offer.isEnterprise || offer.isFree
													? "outline"
													: "default"
											}
											size="lg"
											onClick={() => handleAction(offer.isEnterprise)}
										>
											{offer.isEnterprise
												? "了解更多"
												: offer.isFree
													? "开始使用"
													: "立即开通"}
										</Button>
									</div>
								</div>
							</Card>
						</motion.div>
					))}
				</div>

				{/* 服务保障 */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.5 }}
					className="mt-20"
				>
					<div className="grid gap-8 md:grid-cols-3">
						{promotions.guarantee.items.map((item, index) => (
							<Card
								key={index}
								className="group relative overflow-hidden border-border/50 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm"
							>
								<div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

								<div className="relative z-10 p-6 text-center">
									<div className="mx-auto w-fit rounded-lg bg-blue-500/10 p-3">
										<item.icon className="h-6 w-6 text-blue-500" />
									</div>
									<h4 className="mt-4 font-semibold">{item.title}</h4>
									<p className="mt-2 text-sm text-muted-foreground">
										{item.description}
									</p>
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

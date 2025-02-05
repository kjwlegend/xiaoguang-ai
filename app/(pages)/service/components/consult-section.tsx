"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import {
	PhoneCall,
	Mail,
	MessageSquare,
	Clock,
	CheckCircle,
	ArrowRight,
} from "lucide-react";

const contactMethods = [
	{
		icon: PhoneCall,
		title: "电话咨询",
		description: "与销售顾问直接沟通",
		action: "拨打电话",
		link: "tel:400-888-8888",
	},
	{
		icon: Mail,
		title: "邮件咨询",
		description: "发送需求获取详细方案",
		action: "发送邮件",
		link: "mailto:enterprise@xiaoguanai.com",
	},
	{
		icon: MessageSquare,
		title: "在线咨询",
		description: "在线客服实时解答",
		action: "开始咨询",
		link: "/contact",
	},
];

const consultBenefits = [
	{
		icon: Clock,
		title: "快速响应",
		description: "1个工作日内响应",
	},
	{
		icon: CheckCircle,
		title: "专业服务",
		description: "专属解决方案顾问",
	},
];

export function ConsultSection() {
	const router = useRouter();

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
					className="mx-auto max-w-3xl text-center"
				>
					<h2 className="text-3xl font-bold tracking-tight md:text-4xl">
						开启{" "}
						<span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
							智能化转型
						</span>
					</h2>
					<p className="mt-4 text-lg text-muted-foreground">
						立即联系我们，获取专属解决方案
					</p>
				</motion.div>

				<div className="mt-16 grid gap-6 md:grid-cols-3">
					{contactMethods.map((method, index) => (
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
									<div className="w-fit rounded-lg bg-blue-500/10 p-3">
										<method.icon className="h-6 w-6 text-blue-500" />
									</div>
									<h3 className="mt-4 font-semibold">{method.title}</h3>
									<p className="mt-2 text-sm text-muted-foreground">
										{method.description}
									</p>
									<Button
										variant="ghost"
										className="mt-4 w-full justify-between border border-blue-500/20 bg-background/50 hover:bg-blue-500/10"
										onClick={() => router.push(method.link)}
									>
										{method.action}
										<ArrowRight className="h-4 w-4" />
									</Button>
								</div>
							</Card>
						</motion.div>
					))}
				</div>

				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.5 }}
					className="mx-auto mt-16 max-w-2xl rounded-xl border border-border/50 bg-gradient-to-br from-background/80 to-background/40 p-8 backdrop-blur-sm"
				>
					<div className="grid gap-8 sm:grid-cols-2">
						{consultBenefits.map((benefit, index) => (
							<div key={index} className="flex items-start gap-4">
								<div className="rounded-lg bg-blue-500/10 p-3">
									<benefit.icon className="h-6 w-6 text-blue-500" />
								</div>
								<div>
									<h4 className="font-semibold">{benefit.title}</h4>
									<p className="mt-1 text-sm text-muted-foreground">
										{benefit.description}
									</p>
								</div>
							</div>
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

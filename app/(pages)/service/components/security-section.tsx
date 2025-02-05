"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import {
	Shield,
	Lock,
	FileKey,
	Server,
	UserCheck,
	History,
} from "lucide-react";

const securityFeatures = [
	{
		icon: Shield,
		title: "等保认证",
		description: "通过等级保护三级认证，符合国家安全标准",
	},
	{
		icon: Lock,
		title: "数据加密",
		description: "全链路数据加密，保护企业核心数据安全",
	},
	{
		icon: FileKey,
		title: "访问控制",
		description: "细粒度的权限管理，多维度访问控制",
	},
	{
		icon: Server,
		title: "私有部署",
		description: "支持本地化部署，数据物理隔离",
	},
	{
		icon: UserCheck,
		title: "身份认证",
		description: "多因素认证，确保访问安全",
	},
	{
		icon: History,
		title: "审计追踪",
		description: "全方位操作日志，保障合规性",
	},
];

export function SecuritySection() {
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
						企业级{" "}
						<span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
							安全保障
						</span>
					</h2>
					<p className="mt-4 text-lg text-muted-foreground">
						多重安全防护，为企业数据保驾护航
					</p>
				</motion.div>

				<div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
					{securityFeatures.map((feature, index) => (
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
									<div className="mx-auto w-fit rounded-lg bg-blue-500/10 p-3">
										<feature.icon className="h-6 w-6 text-blue-500" />
									</div>
									<h3 className="mt-4 text-center font-semibold">
										{feature.title}
									</h3>
									<p className="mt-2 text-center text-sm text-muted-foreground">
										{feature.description}
									</p>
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

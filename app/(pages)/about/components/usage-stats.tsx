"use client";

import { Separator } from "@/components/ui/separator";

import { motion } from "framer-motion";

export function UsageStats() {
	return (
		<>
			<motion.div
				initial={{ opacity: 0, y: 20 }}
				whileInView={{ opacity: 1, y: 0 }}
				viewport={{ once: true }}
				transition={{ duration: 0.5 }}
				className="mt-20 text-center"
			>
				<h3 className="text-2xl font-semibold">值得信赖的AI助手</h3>
				<p className="mt-2 text-muted-foreground">
					突破传统AI助手的局限，提供真正的智能化解决方案
				</p>
				<div className="mt-8 flex justify-center gap-12">
					<div className="text-center">
						<div className="text-3xl font-bold text-blue-500">300+</div>
						<div className="mt-1 text-sm text-muted-foreground">专业智能体</div>
					</div>
					<Separator orientation="vertical" className="h-12" />
					<div className="text-center">
						<div className="text-3xl font-bold text-blue-500">10x</div>
						<div className="mt-1 text-sm text-muted-foreground">效率提升</div>
					</div>
					<Separator orientation="vertical" className="h-12" />
					<div className="text-center">
						<div className="text-3xl font-bold text-blue-500">99.9%</div>
						<div className="mt-1 text-sm text-muted-foreground">服务可用性</div>
					</div>
				</div>
			</motion.div>

			<motion.div
				initial={{ opacity: 0, y: 20 }}
				whileInView={{ opacity: 1, y: 0 }}
				viewport={{ once: true }}
				transition={{ duration: 0.5 }}
				className="mt-20 text-center"
			>
				<div className="mt-8 flex justify-center gap-12">
					<div className="text-center">
						<div className="text-3xl font-bold text-blue-500">100,000+</div>
						<div className="mt-1 text-sm text-muted-foreground">活跃用户</div>
					</div>
					<Separator orientation="vertical" className="h-12" />
					<div className="text-center">
						<div className="text-3xl font-bold text-blue-500">50+</div>
						<div className="mt-1 text-sm text-muted-foreground">企业客户</div>
					</div>
					<Separator orientation="vertical" className="h-12" />
					<div className="text-center">
						<div className="text-3xl font-bold text-blue-500">1000万+</div>
						<div className="mt-1 text-sm text-muted-foreground">对话次数</div>
					</div>
				</div>
			</motion.div>
		</>
	);
}

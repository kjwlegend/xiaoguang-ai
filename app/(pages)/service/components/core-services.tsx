"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
	ArrowRight,
	Workflow as WorkflowIcon,
	Server as ServerIcon,
	Lightbulb as LightbulbIcon,
	MessageSquare,
	PenTool,
	BarChart3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
	services,
	type ServiceItem,
	type ActionType,
} from "@/app/config/services";
import { useRouter } from "next/navigation";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { useState } from "react";

function ServiceCard({
	service,
	index,
	onAction,
}: {
	service: ServiceItem;
	index: number;
	onAction: (action: ServiceItem["action"]) => void;
}) {
	return (
		<motion.div
			initial={{ opacity: 0, y: 20 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true }}
			transition={{ duration: 0.5, delay: index * 0.1 }}
			className="h-full"
		>
			<Card
				className={cn(
					"group relative flex h-full flex-col overflow-hidden border-border/50 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm",
					service.highlight && "ring-2 ring-blue-500/20",
				)}
			>
				{/* 图标或背景 */}
				<div className="absolute inset-0 overflow-hidden">
					{service.icon && (
						<div className="absolute right-4 top-4 opacity-5">
							<service.icon className="h-24 w-24" />
						</div>
					)}
				</div>

				<div className="relative z-10 flex h-full flex-col p-6">
					{/* 标题区域 */}
					<div className="mb-4 flex items-center gap-3">
						{service.icon && (
							<div className="rounded-lg bg-blue-500/10 p-2">
								<service.icon className="h-5 w-5 text-blue-500" />
							</div>
						)}
						<h3 className="text-xl font-semibold">{service.title}</h3>
					</div>

					{/* 内容区域 */}
					<div className="flex-1 space-y-4">
						<p className="text-sm text-muted-foreground">
							{service.description}
						</p>
						<ul className="space-y-2">
							{service.features.map((feature, fIndex) => (
								<li
									key={fIndex}
									className="flex items-center text-sm text-muted-foreground"
								>
									<div className="mr-2 h-1 w-1 rounded-full bg-blue-500" />
									{feature}
								</li>
							))}
						</ul>
					</div>

					{/* 按钮区域 */}
					<div className="mt-6">
						<Button
							className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg hover:from-blue-600 hover:to-purple-600"
							size="lg"
							onClick={() => onAction(service.action)}
						>
							{service.cta || "了解更多"}
							<ArrowRight className="ml-2 h-4 w-4" />
						</Button>
					</div>
				</div>

				{/* 悬浮效果装饰 */}
				<div className="absolute inset-0 border-2 border-blue-500/0 opacity-0 transition-all duration-500 group-hover:border-blue-500/20 group-hover:opacity-100" />
			</Card>
		</motion.div>
	);
}

export function CoreServices() {
	const router = useRouter();
	const [modalConfig, setModalConfig] = useState<{
		open: boolean;
		title?: string;
		content?: React.ReactNode;
	}>({
		open: false,
	});

	const handleAction = (action: ServiceItem["action"]) => {
		switch (action.type) {
			case "scroll":
				if (action.target) {
					const element = document.getElementById(action.target);
					if (element) {
						element.scrollIntoView({ behavior: "smooth" });
					}
				}
				break;

			case "navigate":
				if (action.target) {
					router.push(action.target);
				}
				break;

			case "modal":
				if (action.modal) {
					setModalConfig({
						open: true,
						title: action.modal.title,
						content: action.modal.content,
					});
				}
				break;
		}
	};

	return (
		<section className="relative py-20">
			<div className="container relative z-10">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.5 }}
					className="text-center"
				>
					<h2 className="text-3xl font-bold tracking-tight md:text-4xl">
						核心
						<span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
							{" "}
							服务
						</span>
					</h2>
					<p className="mt-4 text-lg text-muted-foreground">
						为企业提供全方位的AI解决方案
					</p>
				</motion.div>

				<div className="mt-16 grid h-full gap-8 md:grid-cols-4">
					{services.map((service, index) => (
						<ServiceCard
							key={index}
							service={service}
							index={index}
							onAction={handleAction}
						/>
					))}
				</div>
			</div>

			{/* 模态框 */}
			<Dialog
				open={modalConfig.open}
				onOpenChange={(open) => setModalConfig({ open })}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>{modalConfig.title}</DialogTitle>
					</DialogHeader>
					<div className="mt-4">{modalConfig.content}</div>
				</DialogContent>
			</Dialog>

			{/* 装饰性光晕 */}
			<div className="pointer-events-none absolute inset-0 -z-10">
				<div className="absolute left-1/4 top-0 h-[300px] w-[300px] rounded-full bg-blue-500/20 blur-[100px]" />
				<div className="absolute right-1/4 top-0 h-[300px] w-[300px] rounded-full bg-purple-500/20 blur-[100px]" />
			</div>
		</section>
	);
}

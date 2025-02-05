"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { getServiceOptions } from "@/app/config/services";

const serviceTypes = [
	{ value: "transform", label: "AI化转型咨询" },
	{ value: "deploy", label: "私有化部署" },
	{ value: "workflow", label: "AI工作流定制" },
];

const companyScales = [
	{ value: "small", label: "100人以下" },
	{ value: "medium", label: "100-500人" },
	{ value: "large", label: "500人以上" },
];

export function ConsultForm() {
	const [loading, setLoading] = useState(false);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		// TODO: 处理表单提交
		await new Promise((resolve) => setTimeout(resolve, 1000));
		setLoading(false);
	};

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
							AI升级之旅
						</span>
					</h2>
					<p className="mt-4 text-lg text-muted-foreground">
						填写以下信息，我们将为您提供专属解决方案
					</p>
				</motion.div>

				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.5, delay: 0.1 }}
					className="mx-auto mt-12 max-w-2xl"
				>
					<Card className="overflow-hidden border-border/50 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm">
						<form onSubmit={handleSubmit} className="space-y-6 p-6">
							<div className="grid gap-6 md:grid-cols-2">
								<div className="space-y-2">
									<label className="text-sm font-medium">联系人姓名</label>
									<Input required placeholder="请输入姓名" />
								</div>
								<div className="space-y-2">
									<label className="text-sm font-medium">联系电话</label>
									<Input required type="tel" placeholder="请输入手机号" />
								</div>
							</div>

							<div className="grid gap-6 md:grid-cols-2">
								<div className="space-y-2">
									<label className="text-sm font-medium">公司名称</label>
									<Input required placeholder="请输入公司名称" />
								</div>
								<div className="space-y-2">
									<label className="text-sm font-medium">公司规模</label>
									<Select>
										<SelectTrigger>
											<SelectValue placeholder="请选择公司规模" />
										</SelectTrigger>
										<SelectContent>
											{companyScales.map((scale) => (
												<SelectItem key={scale.value} value={scale.value}>
													{scale.label}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
							</div>

							<div className="space-y-2">
								<label className="text-sm font-medium">意向服务</label>
								<Select>
									<SelectTrigger>
										<SelectValue placeholder="请选择意向服务" />
									</SelectTrigger>
									<SelectContent>
										{getServiceOptions().map((type) => (
											<SelectItem key={type.value} value={type.value}>
												{type.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							<div className="space-y-2">
								<label className="text-sm font-medium">需求描述</label>
								<Textarea
									required
									placeholder="请简要描述您的需求..."
									className="h-32"
								/>
							</div>

							<Button
								type="submit"
								disabled={loading}
								className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600"
							>
								{loading ? "提交中..." : "提交需求"}
							</Button>
						</form>
					</Card>
				</motion.div>
			</div>

			{/* 装饰性光晕 */}
			<div className="absolute -left-20 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-blue-500/10 blur-[100px]" />
			<div className="absolute -right-20 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-purple-500/10 blur-[100px]" />
		</section>
	);
}

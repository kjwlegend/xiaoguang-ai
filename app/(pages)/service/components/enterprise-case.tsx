"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Building2, Quote, Award } from "lucide-react";

const cases = [
	{
		company: "某全球500强制造企业",
		logo: "https://picsum.photos/seed/case1/100/100",
		industry: "制造业",
		challenge: "需要处理大量多语言技术文档，人工处理效率低下且易出错",
		solution: "部署NOVA智能文档处理系统，实现文档自动化处理",
		results: [
			"文档处理效率提升500%",
			"翻译成本降低60%",
			"错误率降低至0.1%",
			"年节省成本超过1000万",
		],
		quote: "小光AI帮助我们实现了文档处理的自动化，大幅提升了工作效率。",
		spokesperson: {
			name: "张总监",
			title: "技术文档部负责人",
			avatar: "https://picsum.photos/seed/avatar1/100/100",
		},
	},
	{
		company: "某互联网独角兽企业",
		logo: "https://picsum.photos/seed/case2/100/100",
		industry: "电商",
		challenge: "客服团队人力成本高企，服务质量不稳定",
		solution: "导入智能客服矩阵系统，建立智能化服务体系",
		results: [
			"客服响应时间减少80%",
			"用户满意度提升40%",
			"人力成本节省50%",
			"服务覆盖率提升至99.9%",
		],
		quote: "小光AI不仅提升了服务质量，还为我们节省了大量成本。",
		spokesperson: {
			name: "李经理",
			title: "客户服务中心总监",
			avatar: "https://picsum.photos/seed/avatar2/100/100",
		},
	},
];

export function EnterpriseCase() {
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
						成功{" "}
						<span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
							案例
						</span>
					</h2>
					<p className="mt-4 text-lg text-muted-foreground">
						已助力众多企业完成智能化转型
					</p>
				</motion.div>

				<div className="mt-16 grid gap-8 md:grid-cols-2">
					{cases.map((case_, index) => (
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
									<div className="flex items-center gap-4">
										<div className="relative h-12 w-12 overflow-hidden rounded-lg">
											<img
												src={case_.logo}
												alt={case_.company}
												className="h-full w-full object-cover"
											/>
										</div>
										<div>
											<h3 className="font-semibold">{case_.company}</h3>
											<p className="text-sm text-muted-foreground">
												{case_.industry}
											</p>
										</div>
									</div>

									<div className="mt-6 space-y-4">
										<div>
											<h4 className="text-sm font-medium text-muted-foreground">
												挑战
											</h4>
											<p className="mt-1">{case_.challenge}</p>
										</div>
										<div>
											<h4 className="text-sm font-medium text-muted-foreground">
												解决方案
											</h4>
											<p className="mt-1">{case_.solution}</p>
										</div>
										<div>
											<h4 className="text-sm font-medium text-muted-foreground">
												成果
											</h4>
											<ul className="mt-2 grid gap-2 sm:grid-cols-2">
												{case_.results.map((result, rIndex) => (
													<li
														key={rIndex}
														className="flex items-center gap-2 text-sm"
													>
														<span className="h-1.5 w-1.5 rounded-full bg-blue-500/50" />
														{result}
													</li>
												))}
											</ul>
										</div>
									</div>

									<div className="mt-6 rounded-lg bg-gradient-to-br from-blue-500/10 to-purple-500/10 p-4">
										<Quote className="h-5 w-5 text-blue-500/50" />
										<p className="mt-2 text-sm italic text-muted-foreground">
											{case_.quote}
										</p>
										<div className="mt-4 flex items-center gap-3">
											<Avatar>
												<AvatarImage
													src={case_.spokesperson.avatar}
													alt={case_.spokesperson.name}
												/>
												<AvatarFallback>
													{case_.spokesperson.name[0]}
												</AvatarFallback>
											</Avatar>
											<div>
												<div className="text-sm font-medium">
													{case_.spokesperson.name}
												</div>
												<div className="text-xs text-muted-foreground">
													{case_.spokesperson.title}
												</div>
											</div>
										</div>
									</div>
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

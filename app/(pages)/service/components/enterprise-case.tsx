"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Building2, Quote, Award } from "lucide-react";
import { useInView } from "framer-motion";
import { useRef } from "react";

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
	{
		company: "某国内头部电商代运营公司",
		logo: "https://picsum.photos/seed/case3/100/100",
		industry: "电商代运营",
		challenge: "内部系统开发流程复杂，跨团队协作效率低，定制化需求响应慢",
		solution: "构建智能化工作流引擎，打造可视化应用开发平台",
		results: [
			"开发周期缩短70%",
			"团队协作效率提升200%",
			"系统维护成本降低45%",
			"业务需求响应速度提升300%",
		],
		quote: "小光AI的解决方案让我们的开发流程焕然一新，显著提升了团队效能。",
		spokesperson: {
			name: "郑总",
			title: "技术创新中心负责人",
			avatar: "https://picsum.photos/seed/avatar3/100/100",
		},
	},
	{
		company: "某中外合资汽车制造商",
		logo: "https://picsum.photos/seed/case4/100/100",
		industry: "汽车制造",
		challenge: "传统运营流程效率低下，人才招聘与管理存在瓶颈",
		solution: "提供企业AI转型培训体系，构建智能化运营与HR管理平台",
		results: [
			"员工AI应用能力提升200%",
			"招聘流程效率提升150%",
			"人才匹配度提升60%",
			"运营成本降低40%",
		],
		quote:
			"通过小光AI的赋能，我们成功实现了企业的数智化转型，建立了更高效的人才招聘,管理体系, 在员工绩效评估考核方面取得了巨大提升优化。",
		spokesperson: {
			name: "穆总",
			title: "企业技术总监",
			avatar: "https://picsum.photos/seed/avatar4/100/100",
		},
	},
	{
		company: "某领先医疗健康集团",
		logo: "https://picsum.photos/seed/case5/100/100",
		industry: "医疗健康",
		challenge:
			"需要高效处理大量健康报告数据，提供个性化健康分析服务，但人工分析耗时且难以规模化",
		solution: "定制化医疗领域大模型微调与智能体部署，打造智能健康报告分析系统",
		results: [
			"报告分析效率提升800%",
			"客户服务响应时间减少75%",
			"健康建议准确率达95%",
			"客户满意度提升65%",
		],
		quote:
			"小光AI帮助我们实现了健康报告的智能化分析，让我们能够为更多客户提供精准、及时的健康建议。",
		spokesperson: {
			name: "刘经理",
			title: "数字化转型负责人",
			avatar: "https://picsum.photos/seed/avatar5/100/100",
		},
	},
	{
		company: "某跨境电商头部企业",
		logo: "https://picsum.photos/seed/case6/100/100",
		industry: "跨境电商",
		challenge:
			"跨境商品上架流程繁琐，多语言内容制作耗时，图片创作成本高，人工处理效率低下",
		solution:
			"打造一站式跨境电商AI工具链，覆盖商品标题生成、描述优化、多语言翻译及商品图片生成等核心场景",
		results: [
			"商品上架效率提升600%",
			"内容制作成本降低70%",
			"多语言转化率提升45%",
			"商品图片生产速度提升800%",
		],
		quote:
			"小光AI的跨境电商工具极大地提升了我们的运营效率，特别是在多语言内容生产和商品图片创作方面，帮助我们快速打开了海外市场。",
		spokesperson: {
			name: "Andy",
			title: "跨境业务负责人",
			avatar: "https://picsum.photos/seed/avatar6/100/100",
		},
	},
];

export function EnterpriseCase() {
	return (
		<section id="case-section" className="relative py-20">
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

				<div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
					{cases.map((case_, index) => (
						<CaseCard key={index} caseData={case_} index={index} />
					))}
				</div>
			</div>

			{/* 装饰性光晕 */}
			<div className="absolute -left-20 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-blue-500/10 blur-[100px]" />
			<div className="absolute -right-20 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-purple-500/10 blur-[100px]" />
		</section>
	);
}

interface CaseCardProps {
	caseData: (typeof cases)[0];
	index: number;
}

function CaseCard({ caseData, index }: CaseCardProps) {
	const ref = useRef(null);
	const isInView = useInView(ref, { once: true, margin: "-100px" });

	return (
		<motion.div
			ref={ref}
			initial={{ opacity: 0, y: 20 }}
			animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
			transition={{ duration: 0.5, delay: index * 0.1 }}
		>
			<Card className="group relative h-full overflow-hidden border-border/50 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm">
				<div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

				<div className="relative z-10 p-4 sm:p-6">
					{/* Company Header */}
					<div className="flex items-center gap-3">
						<div className="relative h-10 w-10 overflow-hidden rounded-lg sm:h-12 sm:w-12">
							<img
								src={caseData.logo}
								alt={caseData.company}
								className="h-full w-full object-cover"
							/>
						</div>
						<div>
							<h3 className="font-semibold leading-tight">
								{caseData.company}
							</h3>
							<p className="text-xs text-muted-foreground sm:text-sm">
								{caseData.industry}
							</p>
						</div>
					</div>

					{/* Content */}
					<div className="mt-4 space-y-3 sm:mt-6 sm:space-y-4">
						<div>
							<h4 className="text-xs font-medium text-muted-foreground sm:text-sm">
								挑战
							</h4>
							<p className="mt-1 text-sm leading-tight">{caseData.challenge}</p>
						</div>
						<div>
							<h4 className="text-xs font-medium text-muted-foreground sm:text-sm">
								解决方案
							</h4>
							<p className="mt-1 text-sm leading-tight">{caseData.solution}</p>
						</div>
						<div>
							<h4 className="text-xs font-medium text-muted-foreground sm:text-sm">
								成果
							</h4>
							<ul className="mt-2 grid grid-cols-2 gap-2">
								{caseData.results.map((result, rIndex) => (
									<li
										key={rIndex}
										className="flex items-center gap-1.5 text-xs sm:text-sm"
									>
										<span className="h-1.5 w-1.5 rounded-full bg-blue-500/50" />
										{result}
									</li>
								))}
							</ul>
						</div>
					</div>

					{/* Quote */}
					<div className="mt-4 rounded-lg bg-gradient-to-br from-blue-500/10 to-purple-500/10 p-3 sm:mt-6 sm:p-4">
						<Quote className="h-4 w-4 text-blue-500/50" />
						<p className="mt-2 text-xs italic text-muted-foreground sm:text-sm">
							{caseData.quote}
						</p>
						<div className="mt-3 flex items-center gap-2">
							<Avatar className="h-8 w-8">
								<AvatarImage
									src={caseData.spokesperson.avatar}
									alt={caseData.spokesperson.name}
								/>
								<AvatarFallback>{caseData.spokesperson.name[0]}</AvatarFallback>
							</Avatar>
							<div>
								<div className="text-xs font-medium sm:text-sm">
									{caseData.spokesperson.name}
								</div>
								<div className="text-xs text-muted-foreground">
									{caseData.spokesperson.title}
								</div>
							</div>
						</div>
					</div>
				</div>
			</Card>
		</motion.div>
	);
}

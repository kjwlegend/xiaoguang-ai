"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import Image from "next/image";
import styles from "../intro.module.scss";
import {
	BarChart3,
	MessageSquare,
	FileText,
	Stethoscope,
	LineChart,
	PenTool,
	Video,
	Palette,
	Music,
	Users,
	Workflow,
	Target,
	Lightbulb,
	Code2,
	Library,
	Factory,
	GraduationCap,
	Store,
	GitBranch,
	Award,
	HeadphonesIcon,
	Smile,
} from "lucide-react";

const scenarioContent = {
	creative: {
		title: "创意设计",
		scenarios: [
			{
				title: "设计辅助",
				icon: <Palette className="h-8 w-8" />,
				features: [
					"UI设计建议",
					"配色方案推荐",
					"版式布局优化",
					"设计灵感激发",
				],
			},
			{
				title: "内容创作",
				icon: <PenTool className="h-8 w-8" />,
				features: ["短视频脚本", "公众号文章", "创意文案", "故事情节构思"],
			},
			{
				title: "多媒体制作",
				icon: <Video className="h-8 w-8" />,
				features: [
					"AI音乐创作",
					"视频剪辑建议",
					"图片风格设计",
					"动画效果规划",
				],
			},
		],
	},

	product: {
		title: "产品研发",
		scenarios: [
			{
				title: "产品设计",
				icon: <Lightbulb className="h-8 w-8" />,
				features: [
					"需求分析建模",
					"产品原型设计",
					"用户体验优化",
					"创新方案建议",
				],
			},
			{
				title: "技术研发",
				icon: <Code2 className="h-8 w-8" />,
				features: [
					"代码智能助手",
					"技术方案设计",
					"架构优化建议",
					"Bug分析诊断",
				],
			},
			{
				title: "项目管理",
				icon: <GitBranch className="h-8 w-8" />,
				features: [
					"开发计划制定",
					"技术文档生成",
					"敏捷流程优化",
					"项目风险评估",
				],
			},
		],
	},

	professional: {
		title: "专业服务",
		scenarios: [
			{
				title: "法律服务",
				icon: <FileText className="h-8 w-8" />,
				features: [
					"法律文书审阅",
					"案例分析研究",
					"法规政策解读",
					"合同风险提示",
				],
			},
			{
				title: "医疗健康",
				icon: <Stethoscope className="h-8 w-8" />,
				features: [
					"健康管理建议",
					"医学文献解读",
					"症状初步分析",
					"心理健康咨询",
				],
			},
			{
				title: "金融服务",
				icon: <LineChart className="h-8 w-8" />,
				features: [
					"投资组合建议",
					"市场分析报告",
					"风险评估分析",
					"理财规划建议",
				],
			},
		],
	},

	marketing: {
		title: "营销获客",
		scenarios: [
			{
				title: "市场营销",
				icon: <BarChart3 className="h-8 w-8" />,
				features: [
					"营销文案智能生成",
					"社媒内容批量创作",
					"品牌故事构建",
					"营销策略规划",
				],
			},
			{
				title: "获客转化",
				icon: <Users className="h-8 w-8" />,
				features: ["转化路径优化", "落地页优化", "用户触达策略", "转化率提升"],
			},
			{
				title: "品牌营销",
				icon: <Award className="h-8 w-8" />,
				features: [
					"品牌策略规划",
					"品牌声量分析",
					"口碑营销方案",
					"品牌资产管理",
				],
			},
		],
	},

	management: {
		title: "企业管理",
		scenarios: [
			{
				title: "人力资源",
				icon: <Users className="h-8 w-8" />,
				features: [
					"简历智能筛选",
					"员工培训方案",
					"绩效分析报告",
					"人才画像分析",
				],
			},
			{
				title: "流程优化",
				icon: <Workflow className="h-8 w-8" />,
				features: [
					"业务流程重构",
					"效率瓶颈分析",
					"SOP文档生成",
					"工作流自动化",
				],
			},
			{
				title: "决策支持",
				icon: <Target className="h-8 w-8" />,
				features: [
					"数据驱动决策",
					"风险评估分析",
					"竞争策略建议",
					"发展规划咨询",
				],
			},
		],
	},

	education: {
		title: "教育培训",
		scenarios: [
			{
				title: "教育服务",
				icon: <GraduationCap className="h-8 w-8" />,
				features: [
					"个性化学习方案",
					"教学内容生成",
					"学情分析报告",
					"教学质量评估",
				],
			},
			{
				title: "企业培训",
				icon: <Users className="h-8 w-8" />,
				features: [
					"培训课程设计",
					"学习路径规划",
					"能力评估体系",
					"培训效果分析",
				],
			},
			{
				title: "知识管理",
				icon: <Library className="h-8 w-8" />,
				features: [
					"知识体系构建",
					"资料智能整理",
					"知识图谱生成",
					"学习资源推荐",
				],
			},
		],
	},

	operation: {
		title: "数据运营",
		scenarios: [
			{
				title: "数据分析",
				icon: <BarChart3 className="h-8 w-8" />,
				features: [
					"数据洞察分析",
					"趋势预测报告",
					"竞品分析对比",
					"市场机会挖掘",
				],
			},
			{
				title: "用户运营",
				icon: <Users className="h-8 w-8" />,
				features: [
					"用户行为分析",
					"用户分层策略",
					"精准运营方案",
					"用户留存提升",
				],
			},
			{
				title: "效果优化",
				icon: <Target className="h-8 w-8" />,
				features: [
					"转化漏斗分析",
					"效果归因优化",
					"ROI提升方案",
					"增长策略制定",
				],
			},
		],
	},

	service: {
		title: "智能客服",
		scenarios: [
			{
				title: "客户服务",
				icon: <MessageSquare className="h-8 w-8" />,
				features: [
					"智能客服对话",
					"问题自动分类",
					"服务质量监控",
					"满意度优化",
				],
			},
			{
				title: "售后支持",
				icon: <HeadphonesIcon className="h-8 w-8" />,
				features: [
					"故障智能诊断",
					"解决方案推荐",
					"服务流程优化",
					"客户反馈分析",
				],
			},
			{
				title: "体验提升",
				icon: <Smile className="h-8 w-8" />,
				features: [
					"客户旅程优化",
					"触点体验提升",
					"个性化服务",
					"客户关系维护",
				],
			},
		],
	},
};

function ScenarioTab({ data }: { data: typeof scenarioContent.creative }) {
	return (
		<div className="grid gap-6 md:grid-cols-3">
			{data.scenarios.map((scenario, index) => (
				<motion.div
					key={index}
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.5, delay: index * 0.1 }}
				>
					<Card className="group relative overflow-hidden rounded-xl border border-border/50 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm transition-all duration-300">
						<div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

						<div className="relative z-10 p-6">
							<div className="flex items-center gap-4">
								<div className="rounded-lg bg-gradient-to-br from-blue-500/10 to-purple-500/10 p-3 transition-colors duration-300 group-hover:from-blue-500/20 group-hover:to-purple-500/20">
									{scenario.icon}
								</div>
								<h3 className="text-xl font-semibold">{scenario.title}</h3>
							</div>

							<ul className="mt-4 space-y-2">
								{scenario.features.map((feature, fIndex) => (
									<li
										key={fIndex}
										className="flex items-center gap-2 text-muted-foreground transition-colors duration-300 hover:text-foreground"
									>
										<span className="h-1.5 w-1.5 rounded-full bg-blue-500/50" />
										<span>{feature}</span>
									</li>
								))}
							</ul>
						</div>
					</Card>
				</motion.div>
			))}
		</div>
	);
}

export function WhatWeCanDoSection() {
	return (
		<section className="relative space-y-8 py-4">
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
					<h2 className="text-3xl font-bold tracking-tight md:text-4xl">
						全方位
						<span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
							{" "}
							AI助手
						</span>
					</h2>
					<p className="mt-4 text-lg text-muted-foreground">
						覆盖商业、专业服务与创意设计等多个领域，提供全面的智能解决方案
					</p>
				</motion.div>

				<Tabs defaultValue="creative" className="mt-16">
					<TabsList className="mx-auto grid w-full grid-cols-4 lg:w-[800px]">
						<TabsTrigger value="creative">创意设计</TabsTrigger>
						<TabsTrigger value="product">产品研发</TabsTrigger>
						<TabsTrigger value="professional">专业服务</TabsTrigger>
						<TabsTrigger value="marketing">营销获客</TabsTrigger>
					</TabsList>
					<TabsList className="mx-auto mt-2 grid w-full grid-cols-4 lg:w-[800px]">
						<TabsTrigger value="management">企业管理</TabsTrigger>
						<TabsTrigger value="education">教育培训</TabsTrigger>
						<TabsTrigger value="operation">数据运营</TabsTrigger>
						<TabsTrigger value="service">智能客服</TabsTrigger>
					</TabsList>
					<div className="mt-8">
						<TabsContent value="creative">
							<ScenarioTab data={scenarioContent.creative} />
						</TabsContent>
						<TabsContent value="product">
							<ScenarioTab data={scenarioContent.product} />
						</TabsContent>
						<TabsContent value="professional">
							<ScenarioTab data={scenarioContent.professional} />
						</TabsContent>
						<TabsContent value="marketing">
							<ScenarioTab data={scenarioContent.marketing} />
						</TabsContent>
						<TabsContent value="management">
							<ScenarioTab data={scenarioContent.management} />
						</TabsContent>
						<TabsContent value="education">
							<ScenarioTab data={scenarioContent.education} />
						</TabsContent>
						<TabsContent value="operation">
							<ScenarioTab data={scenarioContent.operation} />
						</TabsContent>
						<TabsContent value="service">
							<ScenarioTab data={scenarioContent.service} />
						</TabsContent>
					</div>
				</Tabs>
			</div>

			{/* 装饰性光晕 */}
			<div className="absolute -left-20 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-blue-500/10 blur-[100px]" />
			<div className="absolute -right-20 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-purple-500/10 blur-[100px]" />
		</section>
	);
}

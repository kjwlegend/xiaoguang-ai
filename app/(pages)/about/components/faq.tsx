"use client";

import { motion } from "framer-motion";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion";

const faqContent = [
	{
		question: "为什么选择小光AI而不是直接使用ChatGPT或Deepseek？",
		answer: `小光AI在原有大语言模型的基础上进行了多方面的优化和增强：

• 精细化提示词优化：我们针对不同场景定制了专业的提示词系统，让AI回答更精准、更符合实际需求
• 插件生态支持：集成了多种实用插件，如文生图、OCR识别等，一站式解决多样化需求
• 可自定义提示词：用户可以创建和保存个性化提示词，让AI更好地理解你的独特需求
• 场景化对话：预设了多种专业场景，如写作助手、代码助手等，直接开箱即用
• 更优惠的价格：相比直接使用原生服务，我们提供更实惠的价格和更灵活的套餐选择`,
	},
	{
		question: "小光AI支持哪些特色功能？",
		answer: `我们提供了丰富的特色功能来提升您的使用体验：

• 多模态交互：支持图片识别、语音交互等多种输入方式
• 记忆与上下文：能够在对话中保持上下文连贯性，实现更自然的交流
• 提示词市场：用户可以分享和使用优质提示词，促进社区交流
• 角色预设：内置多种专业角色预设，如教师、程序员、作家等
• 数据导出：支持对话记录的导出和分享，方便知识沉淀`,
	},
	{
		question: "如何开始使用小光AI？",
		answer: `开始使用小光AI非常简单：

1. 注册账号：直接使用手机号或邮箱注册
2. 选择套餐：可以先使用免费额度体验，或直接购买会员套餐
3. 开始对话：选择合适的场景或角色，即可开始AI对话
4. 加入社群：关注我们的公众号，加入用户群获取更多使用技巧和福利`,
	},
	{
		question: "小光AI的数据安全如何保障？",
		answer: `我们高度重视用户数据安全：

• 数据加密：全程SSL加密传输，保护用户隐私
• 隐私保护：严格的数据访问控制，不会泄露用户信息
• 合规运营：符合相关数据保护法规要求
• 可选匿名：支持匿名对话模式，无需担心隐私泄露`,
	},
	{
		question: "遇到问题如何获取帮助？",
		answer: `我们提供多种途径的支持：

• 在线客服：工作时间内快速响应
• 帮助中心：详细的使用教程和常见问题解答
• 用户社群：与其他用户交流使用经验
• 邮件支持：7*24小时邮件支持服务`,
	},
];

export function FaqSection() {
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
						常见
						<span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
							{" "}
							问题
						</span>
					</h2>
					<p className="mt-4 text-lg text-muted-foreground">
						了解更多关于小光AI的信息
					</p>
				</motion.div>

				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.5, delay: 0.2 }}
					className="mx-auto mt-8 max-w-3xl"
				>
					<Accordion type="single" collapsible className="w-full">
						{faqContent.map((item, index) => (
							<AccordionItem key={index} value={`item-${index}`}>
								<AccordionTrigger className="text-left">
									{item.question}
								</AccordionTrigger>
								<AccordionContent className="whitespace-pre-line">
									{item.answer}
								</AccordionContent>
							</AccordionItem>
						))}
					</Accordion>
				</motion.div>
			</div>

			{/* 装饰性光晕 */}
			<div className="pointer-events-none absolute inset-0 -z-10">
				<div className="absolute left-1/4 top-0 h-[300px] w-[300px] rounded-full bg-blue-500/20 blur-[100px]" />
				<div className="absolute right-1/4 top-0 h-[300px] w-[300px] rounded-full bg-purple-500/20 blur-[100px]" />
			</div>
		</section>
	);
}

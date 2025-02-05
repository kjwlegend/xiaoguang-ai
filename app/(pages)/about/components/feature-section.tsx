"use client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useRef, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import styles from "../intro.module.scss";

const highlights = [
	{
		number: "300+",
		label: "专业智能体",
		description: "覆盖各个领域的AI助手",
		image: "/assets/personal-01.webp",
	},
	{
		number: "5+",
		label: "顶级模型",
		description: "全球领先大语言模型支持",
		image: "/assets/personal-02.webp",
	},
	{
		number: "1000+",
		label: "场景模板",
		description: "丰富的应用场景预设",
		image: "/assets/personal-03.webp",
	},
];

export function FeatureSection() {
	const router = useRouter();
	const typedTextSpan = useRef<HTMLSpanElement>(null);
	const cursorSpan = useRef<HTMLSpanElement>(null);
	const timeoutId = useRef<NodeJS.Timeout | null>(null);

	const textArray = ["更智能", "更懂你", "更好用"];
	const typingDelay = 200;
	const erasingDelay = 100;
	const newTextDelay = 2000; // Delay between current and next text
	let textArrayIndex = 0;
	let charIndex = 0;

	const scrollToElement = useCallback((elementId: string) => {
		const element = document.getElementById(elementId);
		if (element) {
			element.scrollIntoView({
				behavior: "smooth",
				block: "nearest",
			});
		}
	}, []);

	const type = useCallback(() => {
		if (charIndex < textArray[textArrayIndex].length) {
			if (!cursorSpan.current?.classList.contains("typing"))
				cursorSpan.current?.classList.add("typing");
			typedTextSpan.current!.textContent +=
				textArray[textArrayIndex].charAt(charIndex);
			charIndex++;
			timeoutId.current = setTimeout(type, typingDelay);
		} else {
			cursorSpan.current?.classList.remove("typing");
			timeoutId.current = setTimeout(erase, newTextDelay);
		}
	}, [textArray, typingDelay, newTextDelay]);

	const erase = useCallback(() => {
		if (charIndex > 0) {
			if (!cursorSpan.current?.classList.contains("typing"))
				cursorSpan.current?.classList.add("typing");
			typedTextSpan.current!.textContent = textArray[textArrayIndex].substring(
				0,
				charIndex - 1,
			);
			charIndex--;
			timeoutId.current = setTimeout(erase, erasingDelay);
		} else {
			cursorSpan.current?.classList.remove("typing");
			textArrayIndex++;
			if (textArrayIndex >= textArray.length) textArrayIndex = 0;
			timeoutId.current = setTimeout(type, typingDelay + 1100);
		}
	}, [textArray, typingDelay, erasingDelay]);

	useEffect(() => {
		if (textArray.length)
			timeoutId.current = setTimeout(type, newTextDelay + 250);
		return () => {
			if (timeoutId.current) clearTimeout(timeoutId.current);
		};
	}, [textArray, newTextDelay, type]);

	return (
		<section className="relative">
			{/* 背景装饰 */}
			<div className="absolute inset-0">
				<div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
				<div className="bg-grid-white/[0.02] absolute inset-0" />
			</div>

			{/* 装饰性光晕 */}
			<div className="pointer-events-none absolute inset-x-0 -z-10">
				<div className="absolute left-[20%] top-0 h-[300px] w-[300px] rounded-full bg-blue-500/20 blur-[100px]" />
				<div className="absolute right-[20%] top-0 h-[300px] w-[300px] rounded-full bg-purple-500/20 blur-[100px]" />
				<div className="absolute bottom-0 left-[40%] h-[300px] w-[300px] rounded-full bg-blue-500/5 blur-[100px]" />
			</div>

			<div className="container relative z-10 mx-auto px-4">
				{/* 主要内容区 */}
				<div className="flex min-h-screen flex-col">
					{/* 标题和描述部分 */}
					<div className="flex flex-1 flex-col items-center justify-center lg:flex-row lg:justify-between">
						<div className="flex-1 space-y-8 py-10">
							<motion.div
								initial={{ opacity: 0, x: -20 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{ delay: 0.2 }}
							>
								<h1 className="text-4xl font-bold tracking-tight md:text-6xl lg:text-7xl">
									小光 AI{" "}
									<span
										ref={typedTextSpan}
										className="inline-block bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent [line-height:1.1]"
									></span>
									<span
										ref={cursorSpan}
										className={cn(styles.cursor, "ml-1 align-text-top")}
									>
										&nbsp;
									</span>
								</h1>
								<h2 className="mt-6 text-2xl text-muted-foreground md:text-3xl">
									新一代智能助手，让AI更懂你
								</h2>
								<p className="mt-6 max-w-xl text-lg text-muted-foreground">
									基于NOVA灵珑技术，集成全球顶尖模型，打造真正懂你的AI助手
								</p>

								<div className="mt-10 flex flex-col gap-4 sm:flex-row">
									<Button
										size="lg"
										onClick={() => router.push("/auth")}
										className="bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg hover:from-blue-600 hover:to-purple-600"
									>
										立即体验
									</Button>
									<Button
										size="lg"
										variant="outline"
										onClick={() => scrollToElement("what-we-can-do")}
										className="border-blue-500/20 bg-background/50 text-muted-foreground backdrop-blur-sm hover:bg-blue-500/10"
									>
										了解更多
									</Button>
								</div>
							</motion.div>
						</div>

						{/* 主图区域 */}
						<motion.div
							initial={{ opacity: 0, scale: 0.9 }}
							animate={{ opacity: 1, scale: 1 }}
							transition={{ delay: 0.4 }}
							className="relative flex-1"
						>
							<div className="relative mx-auto aspect-square w-full max-w-[500px]">
								<Image
									src="/ai-full.png"
									alt="小光AI智能助手"
									fill
									className="object-contain"
									priority
								/>
							</div>
						</motion.div>
					</div>

					{/* Highlights Section - 移到底部 */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.6 }}
						className="grid grid-cols-1 gap-6 pb-20 md:grid-cols-3"
					>
						{highlights.map((item, index) => (
							<motion.div
								key={index}
								whileHover={{ y: -5 }}
								className="group relative overflow-hidden rounded-2xl border border-border/50 bg-gradient-to-br from-background/80 to-background/40 p-6 backdrop-blur-md transition-all duration-300"
							>
								<div className="absolute inset-0 overflow-hidden">
									<Image
										src={item.image}
										alt={item.label}
										width={400}
										height={300}
										className="object-cover opacity-10 transition-all duration-500 group-hover:scale-110 group-hover:opacity-20"
									/>
								</div>
								<div className="relative z-10">
									<div className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-3xl font-bold text-transparent">
										{item.number}
									</div>
									<div className="mt-2 text-xl font-semibold text-muted-foreground">
										{item.label}
									</div>
									<div className="mt-2 text-muted-foreground">
										{item.description}
									</div>
								</div>
							</motion.div>
						))}
					</motion.div>
				</div>
			</div>
		</section>
	);
}

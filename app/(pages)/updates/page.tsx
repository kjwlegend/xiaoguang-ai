"use client"; // 服务器组件

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import RetroGrid from "@/components/ui/retro-grid";
import { items, UpdateItem } from "./contents";
import { useMemo } from "react";

// 统计更新类型数量
function useUpdateStats(items: UpdateItem[]) {
	return useMemo(() => {
		return items.reduce(
			(acc, item) => {
				if (item.type) {
					acc[item.type] = (acc[item.type] || 0) + 1;
				}
				return acc;
			},
			{} as Record<string, number>,
		);
	}, [items]);
}

function TimelineItem({
	children,
	date,
	type,
}: {
	children: React.ReactNode;
	date: string;
	type?: "Feature" | "Fix" | "Improvement" | "BigUpdate";
}) {
	const badgeVariants = {
		Feature: "bg-green-500/10 text-green-500 hover:bg-green-500/20",
		Fix: "bg-red-500/10 text-red-500 hover:bg-red-500/20",
		Improvement: "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20",
		BigUpdate: "bg-purple-500/10 text-purple-500 hover:bg-purple-500/20",
	};

	return (
		<div className="relative pb-8 pl-8">
			{/* 时间线 */}
			<div className="absolute left-0 top-0 h-full w-px bg-border">
				<div className="absolute -left-1 top-2 h-2 w-2 rounded-full bg-muted-foreground" />
			</div>

			<div className="space-y-2">
				<div className="flex items-center gap-2">
					<time className="text-sm text-muted-foreground">{date}</time>
					{type && (
						<Badge variant="secondary" className={badgeVariants[type]}>
							{type}
						</Badge>
					)}
				</div>
				<Card className="bg-card/50 backdrop-blur-sm">
					<div className="p-4">{children}</div>
				</Card>
			</div>
		</div>
	);
}

export default function UpdatesPage() {
	const stats = useUpdateStats(items);
	const sortedItems = [...items].sort(
		(a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
	);

	return (
		<div className="relative min-h-screen">
			<div className="fixed inset-0 z-[1]">
				<RetroGrid />
			</div>

			<div className="container relative z-10 py-20">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					className="mx-auto max-w-2xl space-y-12"
				>
					{/* 顶部引言 */}
					<div className="text-center">
						<motion.div
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={{ delay: 0.5 }}
							className="relative"
						>
							<blockquote className="space-y-2 italic text-muted-foreground">
								<p className="text-lg">
									&ldquo;在路上，永远年轻，永远热泪盈眶...&rdquo;
								</p>
								<footer className="text-sm">
									&mdash;&mdash;杰克&middot;凯鲁亚克《在路上》
								</footer>
							</blockquote>
						</motion.div>
					</div>

					{/* 统计数据 */}
					<div className="grid grid-cols-4 gap-4">
						{Object.entries(stats).map(([type, count]) => (
							<Card key={type} className="p-4 text-center">
								<Badge
									variant="secondary"
									className={badgeVariants[type as keyof typeof badgeVariants]}
								>
									{type}
								</Badge>
								<p className="mt-2 text-2xl font-bold">{count}</p>
								<p className="text-sm text-muted-foreground">更新</p>
							</Card>
						))}
					</div>

					{/* 标题 */}
					<div className="text-center">
						<h1 className="text-3xl font-bold">更新日志</h1>
						<p className="mt-2 text-muted-foreground">
							追踪我们的最新功能和改进
						</p>
					</div>

					{/* 时间线 */}
					<div className="space-y-8">
						{sortedItems.map((item, index) => (
							<TimelineItem key={index} date={item.date} type={item.type}>
								<div className="prose prose-gray dark:prose-invert">
									{item.children}
								</div>
							</TimelineItem>
						))}
					</div>
				</motion.div>
			</div>
		</div>
	);
}

// Badge 样式配置
const badgeVariants = {
	Feature: "bg-green-500/10 text-green-500 hover:bg-green-500/20",
	Fix: "bg-red-500/10 text-red-500 hover:bg-red-500/20",
	Improvement: "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20",
	BigUpdate: "bg-purple-500/10 text-purple-500 hover:bg-purple-500/20",
};

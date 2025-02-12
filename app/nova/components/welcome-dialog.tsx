"use client";

import { useEffect, useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { CheckCircle } from "lucide-react";

export function WelcomeDialog() {
	const [isOpen, setIsOpen] = useState(false);

	useEffect(() => {
		const hasSeenWelcome = localStorage.getItem("hasSeenBossModWelcome");
		// if (!hasSeenWelcome) {
		// 	setIsOpen(true);
		// }
		setIsOpen(true);
	}, []);

	const handleClose = () => {
		localStorage.setItem("hasSeenBossModWelcome", "true");
		setIsOpen(false);
	};

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-[1400px]">
				<DialogHeader>
					<DialogTitle>欢迎使用 灵珑 NOVA 模式</DialogTitle>
					<DialogDescription className="space-y-3 pt-3">
						<p className="rounded-md bg-red-50 p-2 text-sm font-medium text-red-500 dark:bg-red-950/50">
							⚠️ 请注意：使用此功能将消耗较多的对话次数
						</p>

						<div className="rounded-md bg-blue-50 p-2.5 dark:bg-blue-950/50">
							<p className="font-medium text-blue-700 dark:text-blue-300">
								适用场景：
							</p>
							<div className="mt-1 grid grid-cols-2 gap-1.5 text-sm text-blue-600 dark:text-blue-200">
								<div className="flex items-center gap-1">
									<CheckCircle className="h-3.5 w-3.5" />
									<span>项目调研规划</span>
								</div>
								<div className="flex items-center gap-1">
									<CheckCircle className="h-3.5 w-3.5" />
									<span>架构方案设计</span>
								</div>
								<div className="flex items-center gap-1">
									<CheckCircle className="h-3.5 w-3.5" />
									<span>功能分解规划</span>
								</div>
								<div className="flex items-center gap-1">
									<CheckCircle className="h-3.5 w-3.5" />
									<span>竞品分析研究</span>
								</div>
							</div>
						</div>

						<div className="space-y-2">
							<p className="font-medium">使用指南：</p>
							<ul className="list-disc space-y-1 pl-4">
								<li>左侧面板用于控制和配置 AI 代理</li>
								<li>中间区域显示主要工作区</li>
								<li>右侧面板展示输出文件和结果</li>
							</ul>
						</div>
						<div className="space-y-2">
							<p className="font-medium">使用步骤：</p>
							<ul className="list-decimal space-y-1 pl-4">
								<li>在中间面板输入目标和背景信息</li>
								<li>系统会进行任务拆解，请选择并批准要执行的任务</li>
								<li>在左侧面板的系统状态区域点击&ldquo;开始执行&rdquo;</li>
								<li>在中间的行动面板点击具体行动，查看执行细节</li>
							</ul>
							<Image
								src="https://xiaoguangai.oss-cn-shanghai.aliyuncs.com/public/boss-mod-instruction.png"
								alt="Welcome Dialog"
								width={800}
								height={0}
								className="h-auto w-full"
							/>
						</div>
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<Button onClick={handleClose}>我知道了</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

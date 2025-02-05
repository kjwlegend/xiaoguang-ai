"use client";

import { useUserStore } from "@/app/store";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlanningView } from "./components/workspace/planning/PlanningView";
import { MemoryView } from "./components/workspace/MemoryView";
import { ActionsView } from "./components/workspace/ActionsView";

export default function NovaPage() {
	const user = useUserStore((state) => state.user);
	const router = useRouter();

	// 如果用户未登录，显示登录提示
	if (!user.username) {
		return (
			<div className="flex h-full flex-col items-center justify-center gap-4 bg-white p-8">
				<div className="text-center">
					<h2 className="mb-2 text-2xl font-semibold">需要登录</h2>
					<p className="mb-4 text-muted-foreground">请登录后使用 Nova 功能</p>
					<Button
						onClick={() => router.push("/auth")}
						className="min-w-[120px]"
					>
						去登录
					</Button>
				</div>
			</div>
		);
	}

	// 用户已登录，显示正常内容
	return (
		<div className="flex h-full flex-col overflow-y-auto bg-white">
			<Tabs defaultValue="planning" className="flex-1">
				<div className="sticky top-0 z-10 border-b bg-background px-4">
					<TabsList>
						<TabsTrigger value="planning">规划</TabsTrigger>
						<TabsTrigger value="memory">记忆</TabsTrigger>
						<TabsTrigger value="actions">行动</TabsTrigger>
					</TabsList>
				</div>

				<TabsContent value="planning" className="flex-1 overflow-y-auto">
					<PlanningView />
				</TabsContent>

				<TabsContent value="memory" className="flex-1 overflow-y-auto">
					<MemoryView />
				</TabsContent>

				<TabsContent value="actions" className="flex-1 overflow-y-auto">
					<ActionsView />
				</TabsContent>
			</Tabs>
		</div>
	);
}

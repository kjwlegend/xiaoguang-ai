"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { useUserStore } from "@/app/store/user";
import { create } from "zustand";

// 创建一个全局状态来管理对话额度状态
interface ChatBalanceStore {
	hasBalance: boolean;
	setHasBalance: (value: boolean) => void;
}

export const useChatBalanceStore = create<ChatBalanceStore>((set) => ({
	hasBalance: true,
	setHasBalance: (value) => set({ hasBalance: value }),
}));

export function UserStats() {
	const user = useUserStore((state) => state.user);
	const setHasBalance = useChatBalanceStore((state) => state.setHasBalance);
	const [stats, setStats] = useState({
		basicChatBalance: 0,
		proChatBalance: 0,
		usedToday: 0,
	});

	useEffect(() => {
		const basicBalance = user.user_balance.basic_chat_balance;
		const proBalance = user.user_balance.pro_chat_balance;

		setStats({
			basicChatBalance: basicBalance,
			proChatBalance: proBalance,
			usedToday: 0, // TODO: 需要添加今日使用统计
		});

		// 更新全局对话额度状态
		setHasBalance(basicBalance > 0 || proBalance > 0);
	}, [user, setHasBalance]);

	return (
		<div className="space-y-4 border-t pt-4">
			<div className="flex items-center justify-between">
				<h3 className="font-medium">用户额度</h3>
				<span className="text-xs text-muted-foreground">
					今日已用: {stats.usedToday}
				</span>
			</div>
			<div className="grid grid-cols-2 gap-4">
				{/* 基础对话额度 */}
				<Card className="p-4">
					<div className="space-y-1">
						<p className="text-sm text-muted-foreground">基础对话次数</p>
						<p className="text-xl font-bold">
							{stats.basicChatBalance}
							<span className="ml-1 text-sm font-normal text-muted-foreground">
								次
							</span>
						</p>
						{stats.basicChatBalance === 0 && (
							<p className="text-xs text-yellow-600">基础额度已用完</p>
						)}
					</div>
				</Card>

				{/* 高级对话额度 */}
				<Card className="p-4">
					<div className="space-y-1">
						<p className="text-sm text-muted-foreground">高级对话次数</p>
						<p className="text-xl font-bold">
							{stats.proChatBalance}
							<span className="ml-1 text-sm font-normal text-muted-foreground">
								次
							</span>
						</p>
						{stats.proChatBalance === 0 && (
							<p className="text-xs text-yellow-600">高级额度已用完</p>
						)}
					</div>
				</Card>
			</div>

			{/* 额度不足警告 */}
			{(stats.basicChatBalance === 0 || stats.proChatBalance === 0) && (
				<div className="rounded-md bg-yellow-50 p-3">
					<div className="flex">
						<div className="flex-1">
							<p className="text-sm text-yellow-800">
								{stats.basicChatBalance === 0 && stats.proChatBalance === 0
									? "所有对话额度已用完，请及时充值"
									: "部分对话额度已用完，建议及时充值"}
							</p>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}

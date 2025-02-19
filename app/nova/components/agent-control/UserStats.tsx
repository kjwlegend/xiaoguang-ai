"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { useUserStore } from "@/app/store/user";
import { create } from "zustand";
import useAuth from "@/app/hooks/useAuth";
import { workspaceManager } from "@/app/nova/services/workspace/manager";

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
	const { updateUserInfo } = useAuth();
	const [stats, setStats] = useState({
		basicChatBalance: 0,
		proChatBalance: 0,
	});

	// 监听 workspace 事件
	useEffect(() => {
		const handleWorkspaceUpdate = async () => {
			if (user?.id) {
				try {
					await updateUserInfo(user.id);
				} catch (error) {
					console.error("Failed to update user balance:", error);
				}
			}
		};

		// 添加事件监听
		workspaceManager.on("state:updated", handleWorkspaceUpdate);

		// 清理函数
		return () => {
			workspaceManager.off("state:updated", handleWorkspaceUpdate);
		};
	}, [user?.id, updateUserInfo]);

	// 更新余额状态
	useEffect(() => {
		const basicBalance = user.user_balance.basic_chat_balance;
		const proBalance = user.user_balance.pro_chat_balance;

		setStats({
			basicChatBalance: basicBalance,
			proChatBalance: proBalance,
		});

		// 更新全局对话额度状态
		setHasBalance(basicBalance > 0 || proBalance > 0);
	}, [user, setHasBalance]);

	return (
		<div className="space-y-3 border-t pt-3">
			<div className="flex items-center justify-between">
				<h3 className="text-sm font-medium">用户额度</h3>
			</div>
			<div className="grid grid-cols-2 gap-3">
				{/* 基础对话额度 */}
				<Card className="p-3">
					<div className="space-y-0.5">
						<p className="text-xs text-muted-foreground">基础对话次数</p>
						<div className="flex items-baseline">
							<span className="text-lg font-bold">
								{stats.basicChatBalance}
							</span>
							<span className="ml-1 text-xs text-muted-foreground">次</span>
						</div>
						{stats.basicChatBalance === 0 && (
							<p className="text-[11px] text-yellow-600">基础额度已用完</p>
						)}
					</div>
				</Card>

				{/* 高级对话额度 */}
				<Card className="p-3">
					<div className="space-y-0.5">
						<p className="text-xs text-muted-foreground">高级对话次数</p>
						<div className="flex items-baseline">
							<span className="text-lg font-bold">{stats.proChatBalance}</span>
							<span className="ml-1 text-xs text-muted-foreground">次</span>
						</div>
						{stats.proChatBalance === 0 && (
							<p className="text-[11px] text-yellow-600">高级额度已用完</p>
						)}
					</div>
				</Card>
			</div>

			{/* 额度不足警告 */}
			{(stats.basicChatBalance === 0 || stats.proChatBalance === 0) && (
				<div className="rounded-md bg-yellow-50 p-2">
					<p className="text-xs text-yellow-800">
						{stats.basicChatBalance === 0 && stats.proChatBalance === 0
							? "所有对话额度已用完，请及时充值"
							: "部分对话额度已用完，建议及时充值"}
					</p>
				</div>
			)}
		</div>
	);
}

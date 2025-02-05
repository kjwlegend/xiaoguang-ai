"use client";

import { motion } from "framer-motion";
import MembershipUpgrade from "./components/MembershipUpgrade";
import SingleItemsPage from "./components/SingleItemPurchase";
import CardKeyRedeem from "./components/CardKeyRedeem";
import { Toaster } from "@/components/ui/toaster";
import { message } from "antd";
import { useUserStore } from "../../store/user";
import useAuth from "../../hooks/useAuth";
import { useState, useEffect } from "react";

export default function ProductPage() {
	const { user } = useUserStore();
	const { updateUserInfo } = useAuth();

	const [messageApi, contextHolder] = message.useMessage();
	const [isModalVisible, setIsModalVisible] = useState(false);
	const [selectedMembershipType, setSelectedMembershipType] = useState("free");
	const [paymentMethod, setPaymentMethod] = useState("1");
	const [isYearly, setIsYearly] = useState(false);

	const [selectedMembershipName, setSelectedMembershipName] =
		useState("免费会员");
	useEffect(() => {
		switch (selectedMembershipType) {
			case "free":
				setSelectedMembershipName("免费会员");
				break;
			case "gold":
				setSelectedMembershipName("黄金会员");
				break;
			case "diamond":
				setSelectedMembershipName("钻石会员");
				break;
			default:
				setSelectedMembershipName("免费会员");
		}
	}, [selectedMembershipType]);

	const {
		membership_level,
		user_balance,
		membership_expiry_date,
		last_refresh_date,
		id,
		virtual_currency,
	} = user;

	const { basic_chat_balance, basic_tarot_balance } = user_balance;

	const [price, setPrice] = useState({
		free: 0,
		gold: 20,
		diamond: 50,
	});

	useEffect(() => {
		updateUserInfo(id);
	}, [id]);

	return (
		<main className="min-h-screen w-full overflow-x-hidden bg-background">
			<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
				<div className="space-y-20 py-10">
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

					{/* 内容区域 */}
					<div className="relative z-10 space-y-20">
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.5 }}
						>
							<MembershipUpgrade />
						</motion.div>

						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.5, delay: 0.2 }}
						>
							<SingleItemsPage />
						</motion.div>

						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.5, delay: 0.4 }}
						>
							<CardKeyRedeem />
						</motion.div>
					</div>

					{/* 用户当前等级展示 */}
					<div className="relative z-10">
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.5 }}
							className="rounded-xl border border-border/50 bg-gradient-to-br from-background/80 to-background/40 p-6 backdrop-blur-sm"
						>
							<div className="flex flex-col items-center justify-center gap-4 text-center">
								<h2 className="text-2xl font-bold tracking-tight">
									当前会员等级：
									<span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
										{user.membership_level === "free"
											? "免费会员"
											: user.membership_level === "gold"
												? "黄金会员"
												: "钻石会员"}
									</span>
								</h2>
								<div className="flex items-center gap-8 text-muted-foreground">
									<div>
										<p>基础对话余额</p>
										<p className="text-xl font-semibold text-foreground">
											{user.user_balance.basic_chat_balance}次
										</p>
									</div>
									<div>
										<p>高级对话余额</p>
										<p className="text-xl font-semibold text-foreground">
											{user.user_balance.pro_chat_balance}次
										</p>
									</div>
									<div>
										<p>塔罗占卜余额</p>
										<p className="text-xl font-semibold text-foreground">
											{user.user_balance.basic_tarot_balance}次
										</p>
									</div>
								</div>
								{user.membership_level !== "free" && (
									<p className="text-sm text-muted-foreground">
										会员有效期至：
										{new Date(user.membership_expiry_date).toLocaleDateString()}
									</p>
								)}
							</div>
						</motion.div>
					</div>
				</div>
			</div>
			<Toaster />
		</main>
	);
}

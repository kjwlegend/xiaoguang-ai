import React, { useState } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { redeemCardKey } from "@/app/services/api/orders";
import { cn } from "@/lib/utils";

const CardKeyRedeem = () => {
	const [cardKey, setCardKey] = useState("");
	const [loading, setLoading] = useState(false);
	const { toast } = useToast();

	const handleRedeem = async () => {
		if (!cardKey) {
			toast({
				title: "错误",
				description: "请输入卡密",
				variant: "destructive",
			});
			return;
		}

		setLoading(true);
		try {
			const response = await redeemCardKey({ card_key: cardKey });
			if (response.code === 200) {
				toast({
					title: "成功",
					description: "卡密兑换成功",
				});
				setCardKey("");
			} else {
				toast({
					title: "错误",
					description: response.message || "卡密兑换失败",
					variant: "destructive",
				});
			}
		} catch (error) {
			toast({
				title: "错误",
				description: "卡密兑换失败,请稍后再试",
				variant: "destructive",
			});
		} finally {
			setLoading(false);
		}
	};

	return (
		<section className="mx-auto max-w-md">
			<Card className="group relative overflow-hidden rounded-xl border border-border/50 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm transition-all duration-300">
				<div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
				<CardHeader>
					<CardTitle className="text-2xl font-bold tracking-tight">
						卡密兑换
					</CardTitle>
					<CardDescription>输入您的兑换码即可激活相应服务</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="flex gap-2">
						<Input
							placeholder="请输入卡密"
							value={cardKey}
							onChange={(e) => setCardKey(e.target.value)}
							className="bg-background/50"
						/>
						<Button
							onClick={handleRedeem}
							disabled={loading}
							className={cn(
								"bg-gradient-to-r from-blue-500 to-purple-500 text-white",
								"hover:from-blue-600 hover:to-purple-600",
								"disabled:cursor-not-allowed disabled:opacity-50",
							)}
						>
							{loading ? "兑换中..." : "兑换"}
						</Button>
					</div>
				</CardContent>
			</Card>
		</section>
	);
};

export default CardKeyRedeem;

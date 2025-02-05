"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MessageCircle, ArrowUp } from "lucide-react";

export function FloatingButtons() {
	const [isVisible, setIsVisible] = useState(false);

	useEffect(() => {
		const toggleVisibility = () => {
			if (window.scrollY > 300) {
				setIsVisible(true);
			} else {
				setIsVisible(false);
			}
		};

		window.addEventListener("scroll", toggleVisibility);

		return () => {
			window.removeEventListener("scroll", toggleVisibility);
		};
	}, []);

	const scrollToTop = () => {
		window.scrollTo({
			top: 0,
			behavior: "smooth",
		});
	};

	return (
		<div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
			{/* 在线咨询按钮 - 始终显示 */}
			<motion.div
				initial={{ opacity: 0, scale: 0.5 }}
				animate={{ opacity: 1, scale: 1 }}
				transition={{ duration: 0.3 }}
			>
				<Button
					size="icon"
					className={cn(
						"h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg hover:from-blue-600 hover:to-purple-600",
					)}
					onClick={() => window.open("您的客服系统链接")}
				>
					<MessageCircle className="h-5 w-5" />
				</Button>
			</motion.div>

			{/* 返回顶部按钮 - 滚动时显示 */}
			<AnimatePresence>
				{isVisible && (
					<motion.div
						initial={{ opacity: 0, scale: 0.5 }}
						animate={{ opacity: 1, scale: 1 }}
						exit={{ opacity: 0, scale: 0.5 }}
						transition={{ duration: 0.3 }}
					>
						<Button
							size="icon"
							variant="outline"
							className="h-10 w-10 rounded-full border-blue-500/50 text-muted-foreground hover:bg-blue-500/10"
							onClick={scrollToTop}
						>
							<ArrowUp className="h-5 w-5" />
						</Button>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}

export default FloatingButtons;

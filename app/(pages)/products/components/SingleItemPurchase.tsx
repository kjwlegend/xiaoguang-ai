"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useUserStore } from "@/app/store/user";
import CheckoutModal from "./CheckoutModal";
import { getAllProducts } from "../productUtils";
import { Product } from "@/app/services/api/orders";
import { cn } from "@/lib/utils";

const SingleItemsPage = () => {
	const { user } = useUserStore();
	const [quantities, setQuantities] = useState<Record<string, number>>({});
	const [isModalVisible, setIsModalVisible] = useState(false);
	const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

	const products = getAllProducts();

	const handleQuantityChange = (productKey: string, value: number) => {
		setQuantities((prev) => ({
			...prev,
			[productKey]: Math.max(1, value),
		}));
	};

	const handlePurchase = (product: any) => {
		const quantity = quantities[product.product_key] || 1;
		setSelectedProduct({
			productKey: product.product_key,
			name: product.name,
			price: product.price * quantity,
			description: `购买 ${quantity * product.quantity} ${product.unit} ${product.name}`,
			productType: product.product_type,
		});
		setIsModalVisible(true);
	};

	return (
		<section className="space-y-8">
			<div className="text-center">
				<h2 className="text-3xl font-bold tracking-tight md:text-4xl">
					单品
					<span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
						{" "}
						购买
					</span>
				</h2>
				<p className="mt-4 text-lg text-muted-foreground">
					灵活选择，按需购买您所需的服务次数
				</p>
			</div>

			<div className="grid gap-8 md:grid-cols-3">
				{products.map((product, index) => (
					<motion.div
						key={product.product_key}
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: index * 0.1 }}
					>
						<Card className="group relative overflow-hidden rounded-xl border border-border/50 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm transition-all duration-300">
							<div className="absolute inset-0 -z-10 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
							<CardHeader className="flex flex-col items-center justify-center">
								<CardTitle className="text-lg">{product.name}</CardTitle>
								<CardDescription>
									价格: ¥{product.price} / {product.unit}
								</CardDescription>
							</CardHeader>
							<CardContent className="space-y-4">
								<div className="flex items-center justify-center gap-2">
									<Button
										variant="outline"
										size="icon"
										onClick={() =>
											handleQuantityChange(
												product.product_key,
												(quantities[product.product_key] || 1) - 1,
											)
										}
									>
										-
									</Button>
									<Input
										type="number"
										value={quantities[product.product_key] || 1}
										onChange={(e) =>
											handleQuantityChange(
												product.product_key,
												parseInt(e.target.value) || 1,
											)
										}
										className="w-20 text-center"
									/>
									<Button
										variant="outline"
										size="icon"
										onClick={() =>
											handleQuantityChange(
												product.product_key,
												(quantities[product.product_key] || 1) + 1,
											)
										}
									>
										+
									</Button>
								</div>
							</CardContent>
							<CardFooter>
								<Button
									className={cn(
										"w-full",
										"bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600",
									)}
									onClick={() => handlePurchase(product)}
								>
									购买
								</Button>
							</CardFooter>
						</Card>
					</motion.div>
				))}
			</div>

			{selectedProduct && (
				<CheckoutModal
					isVisible={isModalVisible}
					onClose={() => {
						setIsModalVisible(false);
						setSelectedProduct(null);
					}}
					product={selectedProduct}
					quantity={quantities[selectedProduct.productKey] || 1}
					user={user}
				/>
			)}
		</section>
	);
};

export default SingleItemsPage;

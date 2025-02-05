"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { getServiceOptions } from "@/app/config/services";
import { submitConsultForm } from "@/app/services/api/user";
import { toast } from "sonner";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
	DialogFooter,
} from "@/components/ui/dialog";
import { CheckCircle2 } from "lucide-react";

const serviceTypes = [
	{ value: "transform", label: "AI化转型咨询" },
	{ value: "deploy", label: "私有化部署" },
	{ value: "workflow", label: "AI工作流定制" },
];

const companyScales = [
	{ value: "small", label: "100人以下" },
	{ value: "medium", label: "100-500人" },
	{ value: "large", label: "500人以上" },
];

const contactMethods = [
	{ value: "wechat", label: "微信" },
	{ value: "phone", label: "电话" },
	{ value: "qq", label: "QQ" },
	{ value: "email", label: "邮箱" },
];

interface FormData {
	name: string;
	contactMethod: string;
	contactValue: string;
	company?: string;
	scale?: string;
	service: string;
	description?: string;
}

interface FormResponse {
	code: number;
	message: string;
	success: boolean;
	data?: any;
	errors?: string;
}

export function ConsultForm() {
	const [loading, setLoading] = useState(false);
	const [showSuccessDialog, setShowSuccessDialog] = useState(false);
	const [formData, setFormData] = useState<FormData>({
		name: "",
		contactMethod: "",
		contactValue: "",
		service: "",
	});

	const resetForm = () => {
		setFormData({
			name: "",
			contactMethod: "",
			contactValue: "",
			service: "",
			company: "",
			scale: "",
			description: "",
		});
	};

	const getContactPlaceholder = (method: string) => {
		switch (method) {
			case "wechat":
				return "请输入微信号";
			case "phone":
				return "请输入手机号码";
			case "qq":
				return "请输入QQ号码";
			case "email":
				return "请输入电子邮箱";
			default:
				return "请输入联系方式";
		}
	};

	const getContactType = (method: string) => {
		if (method === "email") return "email";
		if (method === "phone") return "tel";
		return "text";
	};

	const getContactMethodLabel = (value: string) => {
		return (
			contactMethods.find((method) => method.value === value)?.label || value
		);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		// 验证必填字段
		if (
			!formData.name ||
			!formData.contactMethod ||
			!formData.contactValue ||
			!formData.service
		) {
			toast.error("请填写所有必填项");
			return;
		}

		setLoading(true);
		try {
			const result: FormResponse = await submitConsultForm(formData);

			if (result.success) {
				setShowSuccessDialog(true);
				// resetForm();
			} else {
				// 处理验证错误
				if (result.errors) {
					toast.error(result.errors);
				} else {
					toast.error(result.message || "提交失败，请重试");
				}
			}
		} catch (error) {
			toast.error("网络错误，请稍后重试");
			console.error("Submit error:", error);
		} finally {
			setLoading(false);
		}
	};

	return (
		<section id="consult-form" className="relative py-20">
			<div className="absolute inset-0">
				<div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
				<div className="bg-grid-white/[0.02] absolute inset-0" />
			</div>

			{/* Success Dialog */}
			<Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
				<DialogContent className="sm:max-w-md">
					<DialogHeader>
						<div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
							<CheckCircle2 className="h-6 w-6 text-green-600" />
						</div>
						<DialogTitle className="text-center text-xl">提交成功</DialogTitle>
						<DialogDescription className="text-center">
							感谢您的咨询，我们的团队将尽快与您联系。
							<br />
							{formData.contactMethod && (
								<>
									您选择的联系方式：
									{getContactMethodLabel(formData.contactMethod)}
								</>
							)}
						</DialogDescription>
					</DialogHeader>
					<DialogFooter className="sm:justify-center">
						<Button
							variant="default"
							onClick={() => {
								setShowSuccessDialog(false);
								resetForm();
							}}
							className="bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600"
						>
							确定
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			<div className="container relative z-10">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.5 }}
					className="mx-auto max-w-3xl text-center"
				>
					<h2 className="text-3xl font-bold tracking-tight md:text-4xl">
						开启{" "}
						<span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
							AI升级之旅
						</span>
					</h2>
					<p className="mt-4 text-lg text-muted-foreground">
						填写以下信息，我们将为您提供专属解决方案
					</p>
				</motion.div>

				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.5, delay: 0.1 }}
					className="mx-auto mt-12 max-w-2xl"
				>
					<Card className="overflow-hidden border-border/50 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm">
						<form onSubmit={handleSubmit} className="space-y-6 p-6">
							<div className="grid gap-6 md:grid-cols-2">
								<div className="space-y-2">
									<label className="text-sm font-medium">
										联系人姓名 <span className="text-red-500">*</span>
									</label>
									<Input
										required
										placeholder="请输入姓名"
										value={formData.name}
										onChange={(e) =>
											setFormData((prev) => ({ ...prev, name: e.target.value }))
										}
									/>
								</div>
								<div className="space-y-2">
									<label className="text-sm font-medium">
										倾向联系方式 <span className="text-red-500">*</span>
									</label>
									<Select
										value={formData.contactMethod}
										onValueChange={(value) =>
											setFormData((prev) => ({
												...prev,
												contactMethod: value,
												contactValue: "",
											}))
										}
									>
										<SelectTrigger>
											<SelectValue placeholder="请选择联系方式" />
										</SelectTrigger>
										<SelectContent>
											{contactMethods.map((method) => (
												<SelectItem key={method.value} value={method.value}>
													{method.label}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
							</div>

							{formData.contactMethod && (
								<div className="space-y-2">
									<label className="text-sm font-medium">
										联系方式 <span className="text-red-500">*</span>
									</label>
									<Input
										required
										type={getContactType(formData.contactMethod)}
										placeholder={getContactPlaceholder(formData.contactMethod)}
										value={formData.contactValue}
										onChange={(e) =>
											setFormData((prev) => ({
												...prev,
												contactValue: e.target.value,
											}))
										}
									/>
								</div>
							)}

							<div className="grid gap-6 md:grid-cols-2">
								<div className="space-y-2">
									<label className="text-sm font-medium">公司名称</label>
									<Input
										placeholder="请输入公司名称"
										value={formData.company}
										onChange={(e) =>
											setFormData((prev) => ({
												...prev,
												company: e.target.value,
											}))
										}
									/>
								</div>
								<div className="space-y-2">
									<label className="text-sm font-medium">公司规模</label>
									<Select
										value={formData.scale}
										onValueChange={(value) =>
											setFormData((prev) => ({ ...prev, scale: value }))
										}
									>
										<SelectTrigger>
											<SelectValue placeholder="请选择公司规模" />
										</SelectTrigger>
										<SelectContent>
											{companyScales.map((scale) => (
												<SelectItem key={scale.value} value={scale.value}>
													{scale.label}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
							</div>

							<div className="space-y-2">
								<label className="text-sm font-medium">
									意向服务 <span className="text-red-500">*</span>
								</label>
								<Select
									required
									value={formData.service}
									onValueChange={(value) =>
										setFormData((prev) => ({ ...prev, service: value }))
									}
								>
									<SelectTrigger>
										<SelectValue placeholder="请选择意向服务" />
									</SelectTrigger>
									<SelectContent>
										{getServiceOptions().map((type) => (
											<SelectItem key={type.value} value={type.value}>
												{type.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							<div className="space-y-2">
								<label className="text-sm font-medium">需求描述</label>
								<Textarea
									placeholder="请简要描述您的需求..."
									className="h-32"
									value={formData.description}
									onChange={(e) =>
										setFormData((prev) => ({
											...prev,
											description: e.target.value,
										}))
									}
								/>
							</div>

							<Button
								type="submit"
								disabled={loading}
								className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600"
							>
								{loading ? (
									<div className="flex items-center gap-2">
										<div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
										提交中...
									</div>
								) : (
									"提交需求"
								)}
							</Button>
						</form>
					</Card>
				</motion.div>
			</div>

			{/* 装饰性光晕 */}
			<div className="absolute -left-20 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-blue-500/10 blur-[100px]" />
			<div className="absolute -right-20 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-purple-500/10 blur-[100px]" />
		</section>
	);
}

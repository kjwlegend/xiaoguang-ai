"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";

import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
	generatePasswordResetCode,
	resetPassword,
} from "@/app/services/api/auth";
// import { toast } from "sonner";

const resetSchema = z
	.object({
		email: z.string().email("请输入有效的邮箱地址"),
		code: z.string().min(4, "验证码至少4位"),
		password: z.string().min(6, "密码至少6位"),
		confirmPassword: z.string(),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "两次输入的密码不一致",
		path: ["confirmPassword"],
	});

interface Props {
	open: boolean;
	onClose: () => void;
}

export function PasswordResetModal({ open, onClose }: Props) {
	const { toast } = useToast();
	const [isLoading, setIsLoading] = useState(false);
	const [isSendingCode, setIsSendingCode] = useState(false);

	const form = useForm<z.infer<typeof resetSchema>>({
		resolver: zodResolver(resetSchema),
	});

	// 发送验证码
	const handleSendCode = async () => {
		const email = form.getValues("email");
		if (!email || !form.trigger("email")) {
			toast({
				variant: "destructive",
				title: "错误",
				description: "请输入有效的邮箱地址",
			});
			return;
		}

		try {
			setIsSendingCode(true);
			const response = await generatePasswordResetCode({ email });
			if (response.success) {
				toast({
					title: "成功",
					variant: "success",
					description: "验证码已发送到您的邮箱",
				});
			} else {
				toast({
					variant: "destructive",
					title: "错误",
					description: response.message,
				});
			}
		} catch (error) {
			toast({
				variant: "destructive",
				title: "错误",
				description: "发送失败，请检查邮箱是否正确",
			});
		} finally {
			setIsSendingCode(false);
		}
	};

	// 重置密码
	const handleResetPassword = async (values: z.infer<typeof resetSchema>) => {
		try {
			setIsLoading(true);
			const response = await resetPassword({
				email: values.email,
				verification_code: values.code,
				new_password: values.password,
			});

			if (response.success) {
				toast({
					title: "成功",
					description: "密码修改成功, 1秒后自动关闭",
					variant: "success",
				});

				form.reset();
				setTimeout(() => {
					onClose();
				}, 1000);
			} else {
				toast({
					variant: "destructive",
					title: "错误",
					description: response.message,
				});
			}
		} catch (error) {
			toast({
				variant: "destructive",
				title: "错误",
				description: "密码修改失败，请检查输入是否正确",
			});
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={onClose}>
			<DialogContent className="sm:max-w-[425px]">
				<DialogHeader>
					<DialogTitle>重置密码</DialogTitle>
				</DialogHeader>

				<Form {...form}>
					<form
						onSubmit={(e) => {
							e.preventDefault();
							e.stopPropagation();
							form.handleSubmit(handleResetPassword)(e);
						}}
						className="space-y-4"
					>
						<FormField
							control={form.control}
							name="email"
							render={({ field }) => (
								<FormItem>
									<FormLabel>邮箱地址</FormLabel>
									<div className="flex gap-2">
										<FormControl>
											<Input placeholder="请输入邮箱" {...field} />
										</FormControl>
										<Button
											type="button"
											variant="outline"
											onClick={handleSendCode}
											disabled={isSendingCode}
										>
											{isSendingCode ? "发送中..." : "获取验证码"}
										</Button>
									</div>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="code"
							render={({ field }) => (
								<FormItem>
									<FormLabel>验证码</FormLabel>
									<FormControl>
										<Input placeholder="请输入验证码" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="password"
							render={({ field }) => (
								<FormItem>
									<FormLabel>新密码</FormLabel>
									<FormControl>
										<Input
											type="password"
											placeholder="请输入新密码"
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="confirmPassword"
							render={({ field }) => (
								<FormItem>
									<FormLabel>确认密码</FormLabel>
									<FormControl>
										<Input
											type="password"
											placeholder="请再次输入新密码"
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<div className="flex justify-end gap-2">
							<Button type="button" variant="outline" onClick={onClose}>
								取消
							</Button>
							<Button
								type="button"
								onClick={form.handleSubmit(handleResetPassword)}
								disabled={isLoading}
							>
								{isLoading ? "提交中..." : "确认修改"}
							</Button>
						</div>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
}

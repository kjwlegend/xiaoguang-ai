"use client";
import styles from "./header.module.scss";

import React, { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAppConfig } from "../store/config";
import { useMobileScreen } from "@/app/hooks/useMobileScreen";

import Link from "next/link";
import Image from "next/image";
import LoginButton from "./userinfo";
import UserInfo from "./userinfo";
import { cn } from "@/lib/utils";
import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
	navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { MenuItems, type MenuItem, type SubMenuItem } from "./menu-items";
import { ThemeSwitcher } from "./themeSwitcher";
import Logo from "./logo";
import { LucideIcon, Menu } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { MobileNav } from "./mobile-nav";

enum Theme {
	Auto = "auto",
	Dark = "dark",
	Light = "light",
}

export function MainNav() {
	const pathname = usePathname();

	return (
		<header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
			<div className="flex h-14 items-center">
				{/* 移动端抽屉菜单 - 移到最左边 */}
				<div className="pl-2 md:hidden">
					<Sheet>
						<SheetTrigger asChild>
							<Button variant="ghost" size="icon">
								<Menu className="h-5 w-5" />
							</Button>
						</SheetTrigger>
						<SheetContent side="left" className="w-[300px] p-0">
							<MobileNav />
						</SheetContent>
					</Sheet>
				</div>

				{/* Logo - 移除左边距，改用 margin */}
				<div className="mx-4">
					<Logo />
				</div>

				{/* PC 导航菜单 */}
				<NavigationMenu className="mx-6 hidden md:block">
					<NavigationMenuList>
						{MenuItems.map((item) => (
							<NavigationMenuItem key={item.key}>
								{item.items ? (
									// 带下拉菜单的项目
									<>
										<NavigationMenuTrigger>
											{item.icon && <item.icon className="mr-2 h-4 w-4" />}
											{item.label}
										</NavigationMenuTrigger>
										<NavigationMenuContent>
											<ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
												{item.items.map((subItem) => (
													<ListItem
														key={subItem.key}
														title={subItem.label}
														href={subItem.url}
														disabled={subItem.disabled}
														icon={subItem.icon}
													>
														{subItem.description}
													</ListItem>
												))}
											</ul>
										</NavigationMenuContent>
									</>
								) : (
									// 普通菜单项
									<Link href={item.url || "#"} legacyBehavior passHref>
										<NavigationMenuLink
											className={navigationMenuTriggerStyle()}
											active={pathname === item.url}
										>
											<span className="flex items-center">
												{item.icon && <item.icon className="mr-2 h-4 w-4" />}
												{item.label}
												{item.isNew && (
													<Badge
														variant="new"
														className="translate-x-[-4px] translate-y-[-8px]"
													>
														new
													</Badge>
												)}
											</span>
										</NavigationMenuLink>
									</Link>
								)}
							</NavigationMenuItem>
						))}
					</NavigationMenuList>
				</NavigationMenu>

				<div className="ml-auto flex items-center pr-4">
					<ThemeSwitcher />
				</div>
			</div>
		</header>
	);
}

// 辅助组件用于渲染下拉菜单项
const ListItem = React.forwardRef<
	React.ElementRef<"a">,
	React.ComponentPropsWithoutRef<"a"> & {
		disabled?: boolean;
		title: React.ReactNode;
		icon?: LucideIcon;
	}
>(({ className, title, children, disabled, icon: Icon, ...props }, ref) => {
	return (
		<li>
			<NavigationMenuLink asChild>
				<a
					ref={ref}
					className={cn(
						"block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors",
						"hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
						disabled && "pointer-events-none opacity-50",
						className,
					)}
					{...props}
					{...(disabled ? { "aria-disabled": true, tabIndex: -1 } : {})}
				>
					<div className="flex items-center text-sm font-medium leading-none">
						{Icon && <Icon className="mr-2 h-4 w-4" />}
						{title}
					</div>
					<p className="mt-1 line-clamp-2 text-sm leading-snug text-muted-foreground">
						{children}
					</p>
				</a>
			</NavigationMenuLink>
		</li>
	);
});
ListItem.displayName = "ListItem";

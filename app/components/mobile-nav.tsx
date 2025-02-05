"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuItems } from "./menu-items";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

export function MobileNav() {
	const pathname = usePathname();

	return (
		<ScrollArea className="h-[calc(100vh-4rem)] pb-10">
			<div className="flex flex-col space-y-2 p-4">
				{MenuItems.map((item) =>
					item.items ? (
						<div key={item.key} className="space-y-3">
							<div className="flex items-center gap-2 px-2 py-1 text-sm font-medium">
								{item.icon && <item.icon className="h-4 w-4" />}
								{item.label}
							</div>
							<div className="grid gap-1 pl-4">
								{item.items.map((subItem) => (
									<Link
										key={subItem.key}
										href={subItem.url}
										className={cn(
											"flex items-center gap-2 rounded-md px-2 py-1.5 text-sm",
											"hover:bg-accent hover:text-accent-foreground",
											"transition-colors",
											subItem.disabled && "pointer-events-none opacity-50",
											pathname === subItem.url &&
												"bg-accent text-accent-foreground",
										)}
									>
										{subItem.icon && <subItem.icon className="h-4 w-4" />}
										<span className="flex-1">{subItem.label}</span>
										{subItem.disabled && (
											<Badge variant="outline" className="ml-auto">
												即将推出
											</Badge>
										)}
									</Link>
								))}
							</div>
						</div>
					) : (
						<Link
							key={item.key}
							href={item.url || "#"}
							className={cn(
								"flex items-center gap-2 rounded-md px-2 py-1.5 text-sm",
								"hover:bg-accent hover:text-accent-foreground",
								"transition-colors",
								pathname === item.url && "bg-accent text-accent-foreground",
							)}
						>
							{item.icon && <item.icon className="h-4 w-4" />}
							<span className="flex-1">{item.label}</span>
							{item.isNew && (
								<Badge variant="new" className="ml-auto">
									new
								</Badge>
							)}
						</Link>
					),
				)}
			</div>
		</ScrollArea>
	);
}

import {
	Home,
	MessageCircle,
	Sparkles,
	Layout,
	GitGraph,
	Users,
	Palette,
	Music,
	ShoppingBag,
	BriefcaseBusinessIcon,
	ServerCog,
	BookOpenIcon,
	LogsIcon,
} from "lucide-react";
import { LucideIcon } from "lucide-react";

export interface SubMenuItem {
	label: string;
	description?: string;
	key: string;
	url: string;
	disabled?: boolean;
	icon?: LucideIcon;
}

export interface MenuItem {
	label: string;
	key: string;
	icon?: LucideIcon;
	url?: string;
	description?: string;
	disabled?: boolean;
	isNew?: boolean;
	items?: SubMenuItem[];
}

export const MenuItems: MenuItem[] = [
	{
		label: "首页",
		key: "home",
		icon: Home,
		url: "/",
		items: [
			{
				label: "介绍",
				key: "about",
				url: "/about",
				icon: BookOpenIcon,
				description: "小光AI的介绍",
			},
			{
				label: "更新日志",
				key: "updates",
				url: "/updates",
				icon: LogsIcon,
				description: "小光AI的更新日志",
			},
		],
	},
	{
		label: "服务",
		key: "service",
		icon: BriefcaseBusinessIcon,
		url: "/service",
		description: "企业AI转型服务",
	},
	{
		label: "对话",
		key: "chat",
		icon: MessageCircle,
		url: "/chats",
	},
	{
		label: "灵珑 NOVA",
		key: "nova",
		icon: Sparkles,
		url: "/nova",
		description: "AI智能助手，为您提供智能对话服务",
		isNew: true,
	},
	{
		label: "应用",
		key: "applications",
		icon: Layout,
		items: [
			{
				label: "塔罗占卜",
				key: "tarot",
				url: "/tarot",
				icon: Sparkles,
				description: "AI驱动的塔罗牌占卜",
			},
			{
				label: "AI绘图",
				key: "drawing",
				url: "/drawing",
				icon: Palette,
				description: "AI驱动的图像生成服务",
				disabled: true,
			},
			{
				label: "AI音乐",
				key: "music",
				url: "/music",
				icon: Music,
				description: "AI驱动的音乐创作与生成",
				disabled: true,
			},
		],
	},
	{
		label: "工作流",
		key: "workflow",
		icon: GitGraph,
		items: [
			{
				label: "链式工作流",
				key: "chain-workflow",
				url: "/workflow-chats",
				icon: GitGraph,
				description: "创建和管理AI工作流程",
			},
			{
				label: "多智能体",
				key: "multi-agent",
				url: "/multi-agents",
				icon: Users,
				description: "多个AI智能体协同工作",
			},
		],
	},
	{
		label: "商城",
		key: "products",
		icon: ShoppingBag,
		url: "/products",
		description: "购买AI服务和积分",
	},
];

export const BottomMenuItems = [
	{
		label: "版本日志",
		key: "updates",
		icon: GitGraph,
		url: "/updates",
	},
];

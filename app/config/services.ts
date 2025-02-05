import {
	Workflow,
	Server,
	Lightbulb,
	MessageSquare,
	BarChart3,
	LucideIcon,
	PenTool,
} from "lucide-react";

export type ActionType = "scroll" | "navigate" | "modal";

export interface ServiceAction {
	type: ActionType;
	// 滚动目标ID或导航URL
	target?: string;
	// 模态框内容配置
	modal?: {
		title: string;
		content: React.ReactNode;
	};
}

export interface ServiceItem {
	id: string;
	title: string;
	description: string;
	features: string[];
	icon: LucideIcon;
	cta?: string;
	highlight?: boolean;
	formLabel?: string; // 用于表单显示的简短描述
	action: ServiceAction;
}

export const services: ServiceItem[] = [
	{
		id: "ai-consulting",
		icon: Lightbulb,
		title: "企业AI化转型咨询",
		description: "专业的AI转型顾问团队，帮助企业制定完整的AI战略规划",
		features: [
			"AI能力评估与规划",
			"业务流程重构设计",
			"数字化转型路径规划",
			"ROI分析与评估",
		],
		cta: "获取转型方案",
		formLabel: "咨询AI转型方案",
		action: {
			type: "scroll",
			target: "consult-form",
		},
	},
	{
		id: "private-deployment",
		icon: Server,
		title: "小光AI私有化部署",
		description: "安全可控的私有化部署方案，保障数据安全与业务连续性",
		features: [
			"本地化部署支持",
			"数据安全隔离",
			"系统定制化配置",
			"专属运维支持",
			"知识库管理",
		],
		cta: "了解部署方案",
		highlight: true,
		formLabel: "咨询私有化部署",
		action: {
			type: "scroll",
			target: "consult-form",
		},
	},
	{
		id: "workflow",
		icon: Workflow,
		title: "AI工作流定制",
		description: "基于企业实际业务场景，打造专属AI工作流",
		features: [
			"场景化流程设计",
			"多模型协同调度",
			"业务系统集成",
			"API接口服务",
		],
		cta: "探索定制服务",
		formLabel: "定制AI工作流",
		action: {
			type: "scroll",
			target: "consult-form",
		},
	},
	{
		id: "chatbot",
		title: "智能客服",
		description:
			"基于企业知识库训练的的智能客服系统，7×24小时在线服务，大幅提升客服效率和用户满意度，嵌入网页，APP，小程序，H5等等",
		features: [
			"多轮对话理解",
			"情感分析",
			"知识库集成",
			"多语言支持",
			"数据分析",
		],
		icon: MessageSquare,
		cta: "开始体验",
		formLabel: "咨询智能客服",
		action: {
			type: "modal",
			modal: {
				title: "智能客服体验",
				content: "<div>这里是智能客服体验内容</div>",
			},
		},
	},
	{
		id: "ai-custom-development",
		title: "AI 定制应用开发",
		description: "为企业提供专属AI解决方案",
		features: ["需求分析与定制方案", "AI设计及开发", "系统集成与维护"],
		icon: PenTool,
		highlight: true,
		cta: "立即咨询",
		formLabel: "咨询AI定制开发",
		action: {
			type: "scroll",
			target: "consult-form",
		},
	},
];

// 获取服务选项，用于表单
export const getServiceOptions = () =>
	services.map((service) => ({
		value: service.id,
		label: service.formLabel || service.title,
	}));

// 通过ID获取服务详情
export const getServiceById = (id: string) =>
	services.find((service) => service.id === id);

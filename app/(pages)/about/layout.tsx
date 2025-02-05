import { Metadata } from "next";

export const metadata: Metadata = {
	title: "小光AI - 新一代智能助手",
	description: "基于NOVA灵珑技术，集成全球顶尖模型，打造真正懂你的AI助手",
	openGraph: {
		title: "小光AI - 新一代智能助手",
		description: "让AI真正懂你，提供专业的智能助手服务",
	},
};

export default function AboutLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return children;
}

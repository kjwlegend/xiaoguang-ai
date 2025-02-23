"use client";

import ReactMarkdown from "react-markdown";
import "katex/dist/katex.min.css";
import RemarkMath from "remark-math";
import RemarkBreaks from "remark-breaks";
import RehypeKatex from "rehype-katex";
import RemarkGfm from "remark-gfm";
import RehypeHighlight from "rehype-highlight";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { useRef, useState, useEffect, useMemo } from "react";
import { copyToClipboard } from "../utils";
import mermaid from "mermaid";
import { useDebouncedCallback } from "use-debounce";
import { showImageModal } from "./ui-lib";
import { Copy, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import LoadingIcon from "@/app/icons/three-dots.svg";
import React, { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

interface MarkdownConfig {
	// 主题配置
	theme?: {
		container?: string; // 容器样式
		prose?: string; // prose 样式
		code?: string; // 代码块样式
		ul?: string;
		ol?: string;
		li?: string;
		h1?: string;
		h2?: string;
		h3?: string;
		h4?: string;
		p?: string;
	};
	// 功能开关
	features?: {
		mermaid?: boolean;
		math?: boolean;
		syntax?: boolean;
		copyButton?: boolean;
		preview?: boolean;
	};
	// 语法高亮配置
	syntaxHighlighter?: {
		theme?: any;
		showLineNumbers?: boolean;
	};
	// 自定义代码块包装器配置
	codeWrapper?: {
		// 指定语言时使用的包装器
		language?: string;
		// 是否自动添加代码块符号
		autoWrap?: boolean;
		// 自定义包装模板
		template?: (content: string) => string;
	};
}

interface MarkdownTheme {
	container?: string;
	prose?: string;
	code?: string;
	ul?: string;
	ol?: string;
	li?: string;
	h1?: string;
	h2?: string;
	h3?: string;
	h4?: string;
	p?: string;
}

export function Mermaid(props: { code: string }) {
	const ref = useRef<HTMLDivElement>(null);
	const [hasError, setHasError] = useState(false);

	useEffect(() => {
		if (props.code && ref.current) {
			mermaid
				.run({
					nodes: [ref.current],
					suppressErrors: true,
				})
				.catch((e) => {
					setHasError(true);
					console.error("[Mermaid] ", e.message);
				});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [props.code]);

	function viewSvgInNewWindow() {
		const svg = ref.current?.querySelector("svg");
		if (!svg) return;
		const text = new XMLSerializer().serializeToString(svg);
		const blob = new Blob([text], { type: "image/svg+xml" });
		showImageModal(URL.createObjectURL(blob));
	}

	if (hasError) {
		return null;
	}

	return (
		<div
			className="no-dark mermaid"
			style={{
				cursor: "pointer",
				overflow: "auto",
			}}
			ref={ref}
			onClick={() => viewSvgInNewWindow()}
		>
			{props.code}
		</div>
	);
}

export function PreCode(props: { children: any }) {
	const ref = useRef<HTMLPreElement>(null);
	const refText = ref.current?.innerText;
	const [mermaidCode, setMermaidCode] = useState("");
	const [viewerOpen, setViewerOpen] = useState(false);
	const [codeType, setCodeType] = useState<"svg" | "html" | null>(null);

	const renderMermaid = useDebouncedCallback(() => {
		if (!ref.current) return;
		const mermaidDom = ref.current.querySelector("code.language-mermaid");
		if (mermaidDom) {
			setMermaidCode((mermaidDom as HTMLElement).innerText);
		}
	}, 600);

	const handleView = () => {
		if (!ref.current) return;
		const code = ref.current.innerText;
		const codeClass = ref.current.querySelector("code")?.className || "";

		if (codeClass.includes("language-svg")) {
			setCodeType("svg");
			setViewerOpen(true);
		} else if (codeClass.includes("language-html")) {
			setCodeType("html");
			setViewerOpen(true);
		}
	};

	useEffect(() => {
		setTimeout(renderMermaid, 1);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [refText]);

	const getCodeLanguage = () => {
		if (!ref.current) return null;
		const codeElement = ref.current.querySelector("code");
		if (codeElement?.className.includes("language-svg")) return "svg";
		if (codeElement?.className.includes("language-html")) return "html";
		return null;
	};

	return (
		<>
			{mermaidCode.length > 0 && (
				<Mermaid code={mermaidCode} key={mermaidCode} />
			)}
			<pre ref={ref} className="group relative">
				<div className="absolute right-2 top-2 flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
					<Button
						variant="outline"
						size="icon"
						className="h-6 w-6 border-none bg-transparent hover:bg-black/20 hover:text-white"
						onClick={() => {
							if (ref.current) {
								copyToClipboard(ref.current.innerText);
							}
						}}
					>
						<Copy className="h-4 w-4" />
					</Button>
					{getCodeLanguage() && (
						<Button
							variant="outline"
							size="sm"
							className="h-6 bg-transparent hover:bg-black/20 hover:text-white"
							onClick={handleView}
						>
							Preview
						</Button>
					)}
				</div>
				{props.children}
			</pre>

			<Dialog open={viewerOpen} onOpenChange={(open) => setViewerOpen(open)}>
				<DialogContent className="h-[80vh] max-w-3xl">
					<DialogHeader>
						<DialogTitle className="flex items-center justify-between">
							{`${codeType?.toUpperCase()} Preview`}
						</DialogTitle>
					</DialogHeader>
					<div className="h-full overflow-auto">
						{codeType === "svg" ? (
							<div
								dangerouslySetInnerHTML={{
									__html: ref.current?.innerText || "",
								}}
								className="flex items-center justify-center rounded bg-white p-4"
							/>
						) : (
							<div className="overflow-hidden rounded bg-white">
								<iframe
									srcDoc={ref.current?.innerText || ""}
									className="h-full min-h-[50vh] w-full border-0"
									sandbox="allow-scripts allow-same-origin"
									title="HTML Preview"
								/>
							</div>
						)}
					</div>
				</DialogContent>
			</Dialog>
		</>
	);
}

function escapeBrackets(text: string) {
	const pattern =
		/(```[\s\S]*?```|`.*?`)|\\\[([\s\S]*?[^\\])\\\]|\\\((.*?)\\\)/g;
	return text.replace(
		pattern,
		(match, codeBlock, squareBracket, roundBracket) => {
			if (codeBlock) {
				return codeBlock; // 保持代码块不变
			} else if (squareBracket) {
				return `$$${squareBracket}$$`; // 将 \[...\] 转换为 $$...$$
			} else if (roundBracket) {
				return `$${roundBracket}$`; // 将 \(...\) 转换为 $...$
			}
			return match;
		},
	);
}

function escapeDollarNumber(text: string) {
	let escapedText = "";

	for (let i = 0; i < text.length; i += 1) {
		let char = text[i];
		const nextChar = text[i + 1] || " ";

		if (char === "$" && nextChar >= "0" && nextChar <= "9") {
			char = "\\$";
		}

		escapedText += char;
	}

	return escapedText;
}

function wrapWithCodeBlock(content: string, config?: MarkdownConfig): string {
	if (!config?.codeWrapper?.autoWrap) return content;

	let processedContent = content;

	// 只有当指定了语言时才进行特殊处理
	if (config.codeWrapper.language) {
		try {
			// 尝试解析和格式化 JSON
			const parsed = JSON.parse(content);
			processedContent = JSON.stringify(parsed, null, 2);
		} catch (e) {
			// 如果解析失败，保持原始内容
			processedContent = content;
		}
	}

	// 根据是否有语言来决定是否添加语言标识符
	const codeBlockStart = config?.codeWrapper?.language
		? `\`\`\`${config.codeWrapper.language}`
		: "```";

	return `${codeBlockStart}\n${processedContent}\n\`\`\``;
}

interface MarkdownComponentProps<T extends HTMLElement>
	extends ComponentPropsWithoutRef<"div"> {
	inline?: boolean;
	className?: string;
	children?: React.ReactNode;
	config?: MarkdownConfig;
}

function MarkdownWrapper({
	content,
	imageBase64,
	config,
}: {
	content: string;
	imageBase64?: string;
	config?: MarkdownConfig;
}) {
	const escapedContent = useMemo(() => {
		return escapeBrackets(escapeDollarNumber(content));
	}, [content]);

	return (
		<div className="markdown-body">
			<ReactMarkdown
				remarkPlugins={[RemarkMath as any, RemarkGfm, RemarkBreaks]}
				rehypePlugins={
					[
						RehypeKatex,
						[
							RehypeHighlight,
							{
								detect: false,
								ignoreMissing: true,
							},
						],
					] as any
				}
				components={{
					pre: PreCode as any,
					h1: ({
						children,
						...props
					}: MarkdownComponentProps<HTMLHeadingElement>) => (
						<h1
							{...props}
							className={cn(
								"my-4 text-2xl font-bold text-gray-900 dark:text-gray-100",
								props.config?.theme?.h1,
							)}
						>
							{children}
						</h1>
					),
					h2: ({
						children,
						...props
					}: MarkdownComponentProps<HTMLHeadingElement>) => (
						<h2
							{...props}
							className={cn(
								"my-3 text-xl font-bold text-gray-900 dark:text-gray-100",
								props.config?.theme?.h2,
							)}
						>
							{children}
						</h2>
					),
					h3: ({
						children,
						...props
					}: MarkdownComponentProps<HTMLHeadingElement>) => (
						<h3
							{...props}
							className={cn(
								"my-2 text-lg font-bold text-gray-900 dark:text-gray-100",
								props.config?.theme?.h3,
							)}
						>
							{children}
						</h3>
					),
					p: ({
						children,
						...props
					}: MarkdownComponentProps<HTMLParagraphElement>) => (
						<p
							{...props}
							className="text-[length:var(--markdown-font-size)]"
							dir="auto"
						>
							{children}
						</p>
					),
					ul: ({ children, ...props }: ComponentPropsWithoutRef<"ul">) => (
						<ul
							{...props}
							className={cn(
								"my-4 list-inside list-disc space-y-1",
								"not-prose",
								"text-[length:var(--markdown-font-size)]",
								config?.theme?.ul,
							)}
							dir="auto"
						>
							{children}
						</ul>
					),

					li: ({ children, ...props }: ComponentPropsWithoutRef<"li">) => (
						<li
							{...props}
							className={cn(
								"not-prose leading-relaxed text-gray-800 dark:text-gray-200",
								config?.theme?.li,
							)}
							dir="auto"
						>
							{children}
						</li>
					),
					code: ({
						inline,
						className,
						children,
						...props
					}: MarkdownComponentProps<HTMLElement>) => {
						const match = /language-(\w+)/.exec(className || "");
						const lang = match && match[1];

						if (inline) {
							return (
								<code className={className} {...props}>
									{children}
								</code>
							);
						}

						return match ? (
							<SyntaxHighlighter
								style={props.config?.syntaxHighlighter?.theme || vscDarkPlus}
								language={lang || "text"}
								PreTag="div"
								showLineNumbers={
									props.config?.syntaxHighlighter?.showLineNumbers
								}
								customStyle={{
									margin: 0,
									background: "transparent",
								}}
								{...props}
							>
								{typeof children === "string" ? children.trim() : ""}
							</SyntaxHighlighter>
						) : (
							<code className={className} {...props}>
								{children}
							</code>
						);
					},
					strong: ({ children }) => (
						<strong className="font-bold text-gray-900 dark:text-gray-100">
							{children}
						</strong>
					),
				}}
				className={config?.theme?.prose}
			>
				{escapedContent}
			</ReactMarkdown>
		</div>
	);
}

export const MarkdownContent = React.memo(MarkdownWrapper);

interface MarkdownProps extends React.DOMAttributes<HTMLDivElement> {
	content: string;
	loading?: boolean;
	fontSize?: number;
	imageBase64?: string;
	children?: string;
	config?: MarkdownConfig;
}

export function Markdown({ config, ...props }: MarkdownProps) {
	const defaultConfig: MarkdownConfig = {
		theme: {
			container: "markdown-body",
			prose: "prose  max-w-none",
			code: "relative group",
			ul: "list-disc list-inside space-y-1 my-4",
			ol: "list-decimal list-inside space-y-1 my-4",
			li: "text-gray-900 dark:text-gray-200 leading-relaxed",
		},
		features: {
			mermaid: true,
			math: true,
			syntax: true,
			copyButton: true,
			preview: true,
		},
		syntaxHighlighter: {
			theme: vscDarkPlus,
			showLineNumbers: false,
		},
		codeWrapper: {
			language: undefined,
			autoWrap: false,
			template: undefined,
		},
	};

	const mergedConfig = useMemo(
		() => ({
			...defaultConfig,
			...config,
			theme: { ...defaultConfig.theme, ...config?.theme },
			features: { ...defaultConfig.features, ...config?.features },
			syntaxHighlighter: {
				...defaultConfig.syntaxHighlighter,
				...config?.syntaxHighlighter,
			},
			codeWrapper: {
				...defaultConfig.codeWrapper,
				...config?.codeWrapper,
			},
		}),
		[config],
	);

	const mdRef = useRef<HTMLDivElement>(null);
	const content = props.content || props.children || "";

	const processedContent = useMemo(() => {
		// 如果内容是对象，先转换为字符串
		let finalContent = content;
		if (typeof content === "object") {
			try {
				finalContent = JSON.stringify(content, null, 2);
			} catch (e) {
				console.error("Failed to stringify content:", e);
				finalContent = String(content);
			}
		}

		return wrapWithCodeBlock(finalContent, config);
	}, [content, config]);

	return (
		<div
			className={cn(mergedConfig.theme?.container || "markdown-body")}
			ref={mdRef}
			onContextMenu={props.onContextMenu}
			onDoubleClickCapture={props.onDoubleClickCapture}
			dir="auto"
		>
			{props.loading ? (
				<LoadingIcon />
			) : (
				<MarkdownContent
					content={processedContent}
					imageBase64={props.imageBase64}
					config={mergedConfig}
				/>
			)}
		</div>
	);
}

export const markdownThemes = {
	dark: {
		container: "markdown-body bg-gray-900 text-gray-100",
		prose: "prose prose-invert max-w-none prose-pre:bg-gray-800",
		code: "relative group bg-gray-800 rounded-lg",
		h1: "text-2xl font-bold text-gray-100",
		h2: "text-xl font-bold text-gray-100",
		h3: "text-lg font-bold text-gray-100",
		p: "text-base text-gray-100",
	},
	light: {
		container: "markdown-body bg-white text-gray-900",
		prose: "prose max-w-none prose-pre:bg-gray-100",
		code: "relative group bg-gray-100 rounded-lg",
		h1: "text-2xl font-bold text-gray-900",
		h2: "text-xl font-bold text-gray-900",
		h3: "text-lg font-bold text-gray-900",
		p: "text-base text-gray-900",
	},
	minimal: {
		container: "markdown-body",
		prose: "prose max-w-none",
		code: "relative group",
		h1: "text-2xl font-bold text-gray-900",
		h2: "text-xl font-bold text-gray-900",
		h3: "text-lg font-bold text-gray-900",
		p: "text-base text-gray-900",
	},
} as const;

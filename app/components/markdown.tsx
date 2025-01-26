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

interface MarkdownConfig {
	// 主题配置
	theme?: {
		container?: string; // 容器样式
		prose?: string; // prose 样式
		code?: string; // 代码块样式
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

function MarkdownWrapper(props: { content: string; imageBase64?: string }) {
	const escapedContent = useMemo(() => {
		return escapeBrackets(escapeDollarNumber(props.content));
	}, [props.content]);

	return (
		<div className="markdown-body" style={{ fontSize: "inherit" }}>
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
					p: (pProps) => <p {...pProps} dir="auto" />,
					code: ({
						inline,
						className,
						children,
						...props
					}: {
						inline?: boolean;
						className?: string;
						children?: React.ReactNode;
					}) => {
						// 提取语言标识
						const match = /language-(\w+)/.exec(className || "");
						const lang = match && match[1];

						// 处理内联代码
						if (inline) {
							return (
								<code className={className} {...props}>
									{children}
								</code>
							);
						}

						// 处理代码块
						if (match) {
							// 确保代码内容是字符串并处理可能的 React 元素
							const codeString = React.Children.toArray(children)
								.map((child) =>
									typeof child === "string"
										? child
										: (child as any)?.props?.children || "",
								)
								.join("");

							// 特殊语言处理 (svg, html)
							if (lang === "svg" || lang === "html") {
								return (
									<code className={className} {...props}>
										{codeString}
									</code>
								);
							}

							// 其他语言使用 SyntaxHighlighter
							return (
								<SyntaxHighlighter
									style={vscDarkPlus}
									language={lang || "text"}
									PreTag="div"
									{...props}
									wrapLines={true}
									showLineNumbers={false}
									customStyle={{
										margin: 0,
										background: "transparent",
									}}
								>
									{codeString.trim()}
								</SyntaxHighlighter>
							);
						}

						// 默认代码渲染
						return (
							<code className={className} {...props}>
								{children}
							</code>
						);
					},
					a: (aProps) => {
						const href = aProps.href || "";
						const isInternal = /^\/#/i.test(href);
						const target = isInternal ? "_self" : (aProps.target ?? "_blank");
						return (
							<a
								{...aProps}
								target={target}
								rel={isInternal ? undefined : "noopener noreferrer"}
							/>
						);
					},
				}}
				// className=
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
			className={config?.theme?.container || "markdown-body"}
			style={{
				fontSize: `${props.fontSize ?? 14}px`,
			}}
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
	},
	light: {
		container: "markdown-body bg-white text-gray-900",
		prose: "prose max-w-none prose-pre:bg-gray-100",
		code: "relative group bg-gray-100 rounded-lg",
	},
	minimal: {
		container: "markdown-body",
		prose: "prose max-w-none",
		code: "relative group",
	},
} as const;

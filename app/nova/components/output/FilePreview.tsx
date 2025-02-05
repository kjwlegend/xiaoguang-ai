"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { useEffect, useState } from "react";
import { workspaceManager } from "../../services/workspace/manager";
import { StoredFile } from "../../services/storage/types";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Markdown } from "@/app/components/markdown";
import { Button } from "@/components/ui/button";
import { Download, Copy, X } from "lucide-react";

interface FilePreviewProps {
	selectedFile: StoredFile | null;
	onClose?: () => void;
}

export function FilePreview({ selectedFile, onClose }: FilePreviewProps) {
	const [file, setFile] = useState<StoredFile | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (!selectedFile) {
			setFile(null);
			return;
		}

		async function loadFile() {
			try {
				setLoading(true);
				setError(null);
				const content = await workspaceManager.readFile(selectedFile?.path!);
				setFile({
					...selectedFile,
					content,
				} as StoredFile);
			} catch (err) {
				setError(err instanceof Error ? err.message : "加载文件失败");
			} finally {
				setLoading(false);
			}
		}

		loadFile();
	}, [selectedFile]);

	const handleCopyContent = async () => {
		if (file?.content) {
			try {
				await navigator.clipboard.writeText(file.content);
			} catch (error) {
				console.error("复制失败:", error);
			}
		}
	};

	const handleDownload = () => {
		if (file?.content) {
			const blob = new Blob([file.content], { type: "text/plain" });
			const url = URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = file.metadata.title || "download.txt";
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			URL.revokeObjectURL(url);
		}
	};

	function getFileType(file: StoredFile): "markdown" | "code" | "text" {
		// 检查文件类型
		if (file.metadata.type === "markdown" || file.path.endsWith(".md")) {
			return "markdown";
		}

		// 检查是否是代码文件
		const codeExtensions = [
			".ts",
			".js",
			".tsx",
			".jsx",
			".json",
			".py",
			".java",
			".cpp",
			".c",
			".html",
			".css",
			".scss",
			".sql",
			".sh",
			".yaml",
			".yml",
		];
		if (codeExtensions.some((ext) => file.path.endsWith(ext))) {
			return "code";
		}

		return "text";
	}

	function getLanguageFromPath(path: string): string {
		const ext = path.split(".").pop()?.toLowerCase() || "";
		const languageMap: Record<string, string> = {
			ts: "typescript",
			js: "javascript",
			tsx: "typescript",
			jsx: "javascript",
			json: "json",
			py: "python",
			java: "java",
			cpp: "cpp",
			c: "c",
			html: "html",
			css: "css",
			scss: "scss",
			sql: "sql",
			sh: "bash",
			yaml: "yaml",
			yml: "yaml",
		};
		return languageMap[ext] || "plaintext";
	}

	function formatCodeContent(content: string, language: string): string {
		// 确保代码内容被正确包裹在代码块中
		if (!content.startsWith("```") && !content.endsWith("```")) {
			return `\`\`\`${language}\n${content}\n\`\`\``;
		}
		return content;
	}

	if (!selectedFile) {
		return (
			<div className="flex h-full items-center justify-center text-muted-foreground">
				选择文件以预览
			</div>
		);
	}

	if (loading) {
		return (
			<div className="flex h-full items-center justify-center">
				<Loader2 className="h-6 w-6 animate-spin" />
			</div>
		);
	}

	if (error) {
		return (
			<div className="flex h-full items-center justify-center text-destructive">
				{error}
			</div>
		);
	}

	if (!file) {
		return (
			<div className="flex h-full items-center justify-center text-muted-foreground">
				文件未找到
			</div>
		);
	}

	const fileType = getFileType(file);
	const language = fileType === "code" ? getLanguageFromPath(file.path) : "";

	return (
		<div className="flex h-full flex-col">
			{/* 文件头部信息 */}
			<div className="flex items-center justify-between border-b p-4">
				<div>
					<h2 className="text-lg font-semibold">
						{file.metadata.title || file.path}
					</h2>
					<div className="text-sm text-muted-foreground">
						最后更新: {new Date(file.metadata.updated).toLocaleString()}
					</div>
				</div>
				<div className="flex items-center gap-2">
					<Button variant="ghost" size="icon" onClick={handleCopyContent}>
						<Copy className="h-4 w-4" />
					</Button>
					<Button variant="ghost" size="icon" onClick={handleDownload}>
						<Download className="h-4 w-4" />
					</Button>
					{onClose && (
						<Button variant="ghost" size="icon" onClick={onClose}>
							<X className="h-4 w-4" />
						</Button>
					)}
				</div>
			</div>

			{/* 文件内容 */}
			<ScrollArea className="flex-1">
				<div className="rounded-lg p-4">
					{fileType === "markdown" ? (
						<Markdown content={file.content} />
					) : fileType === "code" ? (
						// <div className="font-mono">
						<Markdown
							config={{
								codeWrapper: {
									autoWrap: true,
								},
							}}
							content={file.content}
						/>
					) : (
						// </div>
						<pre className="whitespace-pre-wrap font-sans">{file.content}</pre>
					)}
				</div>
			</ScrollArea>
		</div>
	);
}

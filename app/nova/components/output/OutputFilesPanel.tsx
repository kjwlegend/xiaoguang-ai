"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileNode, FileTree } from "./FileTree";
import { FilePreview } from "./FilePreview";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Download, RefreshCcw, Search } from "lucide-react";
import { useState } from "react";
import { storage } from "../../services/storage/indexed-db";
import { StoredFile } from "../../services/storage/types";
import { workspaceManager } from "../../services/workspace/manager";

export function OutputFilesPanel() {
	const [selectedFile, setSelectedFile] = useState<StoredFile | null>(null);
	const [searchTerm, setSearchTerm] = useState("");
	const [isRefreshing, setIsRefreshing] = useState(false);
	const [refreshKey, setRefreshKey] = useState(0);

	const handleRefresh = async () => {
		setIsRefreshing(true);
		try {
			setRefreshKey((key) => key + 1);
		} finally {
			setIsRefreshing(false);
		}
	};

	const handleExport = async () => {
		try {
			const files = await workspaceManager.listFiles();
			if (!files.length) {
				console.warn("没有可导出的文件");
				return;
			}

			// 使用 JSZip 创建压缩文件
			const JSZip = (await import("jszip")).default;
			const zip = new JSZip();

			// 添加所有文件到 zip
			for (const file of files) {
				try {
					// 直接使用文件的 content 而不是重新读取
					if (file.content) {
						zip.file(file.path, file.content);
					}
				} catch (error) {
					console.warn(`跳过文件 ${file.path}:`, error);
				}
			}

			// 检查是否有文件被添加到 zip
			const zipFiles = Object.keys(zip.files);
			if (!zipFiles.length) {
				console.error("没有文件被添加到压缩包中");
				return;
			}

			// 生成并下载 zip 文件
			const blob = await zip.generateAsync({ type: "blob" });
			const url = URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = "project-export.zip";
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			URL.revokeObjectURL(url);
		} catch (error) {
			console.error("导出项目失败:", error);
		}
	};

	return (
		<div className="flex h-full flex-col space-y-4">
			<div className="space-y-4 p-4">
				{/* <div className="flex space-x-2">
					<div className="relative flex-1">
						<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
						<Input
							placeholder="搜索文件..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className="pl-9"
						/>
					</div>
					<Button
						variant="outline"
						size="icon"
						onClick={handleRefresh}
						disabled={isRefreshing}
					>
						<RefreshCcw
							className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
						/>
					</Button>
				</div> */}
				<div className="flex items-center justify-between">
					<h2 className="text-sm font-medium">输出文件</h2>
					<Button variant="outline" size="sm" onClick={handleExport}>
						<Download className="mr-2 h-4 w-4" />
						导出项目
					</Button>
				</div>
			</div>

			{/* File Tree */}
			<div className="flex-1 overflow-hidden">
				<FileTree onSelect={setSelectedFile} onRefresh={handleRefresh} />
			</div>

			{/* File Preview Dialog */}
			<Dialog open={!!selectedFile} onOpenChange={() => setSelectedFile(null)}>
				<DialogContent className="h-[80vh] max-w-4xl">
					<DialogHeader>
						<DialogTitle>文件预览</DialogTitle>
					</DialogHeader>
					<div className="flex-1 overflow-hidden">
						<FilePreview
							selectedFile={selectedFile}
							onClose={() => setSelectedFile(null)}
						/>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
}

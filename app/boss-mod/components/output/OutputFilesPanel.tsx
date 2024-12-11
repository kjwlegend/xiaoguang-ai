"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileTree } from "./FileTree";
import { FilePreview } from "./FilePreview";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Download, RefreshCcw, Search } from "lucide-react";
import { useState, useEffect } from "react";
import { workspaceManager } from "../../services/workspace/manager";
import { useWorkspace } from "@/app/boss-mod/contexts/workspace";
export function OutputFilesPanel() {
	const [selectedFile, setSelectedFile] = useState<string | null>(null);
	const [searchTerm, setSearchTerm] = useState("");
	const [files, setFiles] = useState<string[]>([]);

	const handleExport = () => {
		// TODO: 实现导出功能
		// 1. 导出单个文件
		// 2. 导出整个项目
		// 3. 导出选中的文件
	};

	// 监听 workspace 清理事件
	useEffect(() => {
		const handleWorkspaceCleared = () => {
			console.log("[OutputFilesPanel] Workspace cleared, resetting view state");
			// 重置文件列表
			setFiles([]);
			setSelectedFile(null);
		};

		workspaceManager.on("cleared", handleWorkspaceCleared);
		return () => {
			workspaceManager.off("cleared", handleWorkspaceCleared);
		};
	}, []);

	return (
		<div className="flex h-full flex-col">
			{/* Header */}
			<div className="space-y-4 border-b p-4">
				<div className="flex items-center space-x-2">
					<div className="relative flex-1">
						<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
						<Input
							placeholder="搜索文件..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className="pl-9"
						/>
					</div>
					<Button variant="outline" size="icon">
						<RefreshCcw className="h-4 w-4" />
					</Button>
				</div>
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
				<FileTree onSelect={setSelectedFile} />
			</div>

			{/* File Preview Dialog */}
			<Dialog open={!!selectedFile} onOpenChange={() => setSelectedFile(null)}>
				<DialogContent className="max-h-[80vh] max-w-3xl">
					<DialogHeader>
						<DialogTitle>文件预览</DialogTitle>
					</DialogHeader>
					<div className="overflow-auto">
						<FilePreview fileId={selectedFile} />
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
}

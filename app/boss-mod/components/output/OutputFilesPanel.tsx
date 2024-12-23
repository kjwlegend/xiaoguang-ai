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
		// TODO: 实现导出功能
		// 1. 获取所有文档
		// 2. 创建 zip 文件
		// 3. 下载
	};

	return (
		<div className="flex h-full flex-col space-y-4">
			<div className="space-y-4 p-4">
				<div className="flex space-x-2">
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
				<FileTree onSelect={setSelectedFile} onRefresh={handleRefresh} />
			</div>

			{/* File Preview Dialog */}
			<Dialog open={!!selectedFile} onOpenChange={() => setSelectedFile(null)}>
				<DialogContent className="max-h-[80vh] max-w-3xl">
					<DialogHeader>
						<DialogTitle>文件预览</DialogTitle>
					</DialogHeader>
					<div className="overflow-auto">
						<FilePreview selectedFile={selectedFile} />
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
}

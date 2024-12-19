"use client";

import {
	ChevronRight,
	ChevronDown,
	File,
	Folder,
	Download,
	Loader2,
	RefreshCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { useState, useEffect } from "react";
import { StoredFile } from "../../services/storage/types";
import { workspaceManager } from "../../services/workspace/manager";

interface FileTreeProps {
	onSelect: (file: StoredFile) => void;
	onRefresh?: () => void;
}

interface FileNode {
	id: string;
	name: string;
	type: "file" | "folder";
	children?: FileNode[];
	file?: StoredFile;
}

export function FileTree({ onSelect, onRefresh }: FileTreeProps) {
	const [files, setFiles] = useState<FileNode[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		loadFiles();

		// 监听文件更新事件
		const handleFilesUpdated = (updatedFiles: StoredFile[]) => {
			console.log("Files updated:", updatedFiles);
			const tree = buildFileTree(updatedFiles);
			setFiles(tree);
		};

		workspaceManager.on("file:updated", handleFilesUpdated);
		workspaceManager.on("file:saved", handleFilesUpdated);

		return () => {
			workspaceManager.off("file:updated", handleFilesUpdated);
			workspaceManager.off("file:saved", handleFilesUpdated);
		};
	}, []);

	async function loadFiles() {
		try {
			setLoading(true);
			const files = await workspaceManager.listWorkspaceFiles();
			console.log("Loaded files:", files);
			const tree = buildFileTree(files);
			console.log("Built tree:", tree);
			setFiles(tree);
		} catch (error) {
			console.error("Error loading files:", error);
		} finally {
			setLoading(false);
		}
	}

	function buildFileTree(files: StoredFile[]): FileNode[] {
		// 创建根对象，用于存储所有节点
		const root: { [key: string]: FileNode } = {};

		// 遍历每个文件
		files.forEach((file) => {
			// 将文件路径分割成部分，并过滤掉空字符串
			// 例如: "docs/images/photo.jpg" => ["docs", "images", "photo.jpg"]
			const parts = file.path.split("/").filter(Boolean);
			let current = root;

			// 遍历路径的每个部分
			parts.forEach((part, index) => {
				// 判断是否是路径的最后一部分（即文件名）
				const isLastPart = index === parts.length - 1;

				// 生成节点ID
				// 如果是文件：使用文件ID
				// 如果是文件夹：使用 "folder-" 前缀加上路径部分
				// 例如: "folder-docs-images"
				const nodeId = isLastPart
					? file.id
					: `folder-${parts.slice(0, index + 1).join("-")}`;

				// 如果节点不存在，创建新节点
				if (!current[nodeId]) {
					current[nodeId] = {
						id: nodeId,
						name: part,
						type: isLastPart ? "file" : "folder", // 设置节点类型
						children: isLastPart ? undefined : [], // 文件没有子节点
						file: isLastPart ? file : undefined, // 只有文件节点存储文件信息
					};
				}

				// 如果不是最后一部分（即是文件夹），更新 current 指向子节点数组
				if (!isLastPart) {
					current = current[nodeId].children as FileNode[];
				}
			});
		});

		function convertToArray(node: { [key: string]: FileNode }): FileNode[] {
			return (
				Object.values(node) // 将对象转换为值数组
					.map((n) => ({
						...n, // 保留节点的所有现有属性
						// 递归处理子节点
						children: n.children
							? convertToArray(n.children as { [key: string]: FileNode })
							: undefined,
					}))
					// 对节点进行排序
					.sort((a, b) => {
						// 首先按类型排序：文件夹在前，文件在后
						if (a.type !== b.type) {
							return a.type === "folder" ? -1 : 1;
						}
						// 同类型则按名称字母顺序排序
						return a.name.localeCompare(b.name);
					})
			);
		}

		return convertToArray(root);
	}

	const refresh = async () => {
		setLoading(true);
		try {
			await workspaceManager.refreshFiles();
			if (onRefresh) {
				onRefresh();
			}
		} finally {
			setLoading(false);
		}
	};

	const handleNodeSelect = (node: FileNode) => {
		if (node.type === "file" && node.file) {
			onSelect(node.file);
		}
	};

	if (loading) {
		return (
			<div className="flex items-center justify-center p-4">
				<Loader2 className="h-6 w-6 animate-spin" />
			</div>
		);
	}

	if (files.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center p-4 text-muted-foreground">
				<div className="text-sm">暂无文件</div>
				<Button variant="ghost" size="sm" onClick={refresh} className="mt-2">
					<RefreshCcw className="mr-2 h-4 w-4" />
					刷新
				</Button>
			</div>
		);
	}

	return (
		<div className="p-2">
			{files.map((file) => (
				<FileTreeNode
					key={file.id}
					node={file}
					onSelect={handleNodeSelect}
					level={0}
				/>
			))}
		</div>
	);
}

interface FileTreeNodeProps {
	node: FileNode;
	onSelect: (node: FileNode) => void;
	level: number;
}

function FileTreeNode({ node, onSelect, level }: FileTreeNodeProps) {
	const [isExpanded, setIsExpanded] = useState(false);
	const hasChildren =
		node.type === "folder" && node.children && node.children.length > 0;
	const paddingLeft = `${level * 12 + 4}px`;

	const handleClick = () => {
		if (node.type === "folder") {
			setIsExpanded(!isExpanded);
		} else {
			onSelect(node);
		}
	};

	const handleExport = (e: React.MouseEvent) => {
		e.stopPropagation();
		// 导出功能将在后续实现
	};

	return (
		<div>
			<ContextMenu>
				<ContextMenuTrigger>
					<div
						className="flex cursor-pointer items-center rounded-md px-2 py-1 hover:bg-accent"
						style={{ paddingLeft }}
						onClick={handleClick}
					>
						{hasChildren ? (
							isExpanded ? (
								<ChevronDown className="h-4 w-4 shrink-0" />
							) : (
								<ChevronRight className="h-4 w-4 shrink-0" />
							)
						) : (
							<span className="w-4" />
						)}
						{node.type === "folder" ? (
							<Folder className="mr-2 h-4 w-4 shrink-0" />
						) : (
							<File className="mr-2 h-4 w-4 shrink-0" />
						)}
						<span className="text-sm">{node.name}</span>
						{node.file && (
							<Badge variant="outline" className="ml-2 text-xs">
								{node.file.metadata.type}
							</Badge>
						)}
					</div>
				</ContextMenuTrigger>
				<ContextMenuContent>
					<ContextMenuItem onClick={handleExport}>
						<Download className="mr-2 h-4 w-4" />
						导出
					</ContextMenuItem>
				</ContextMenuContent>
			</ContextMenu>

			{hasChildren && isExpanded && (
				<div>
					{node.children!.map((child) => (
						<FileTreeNode
							key={child.id}
							node={child}
							onSelect={onSelect}
							level={level + 1}
						/>
					))}
				</div>
			)}
		</div>
	);
}

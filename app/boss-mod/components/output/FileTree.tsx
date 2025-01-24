"use client";

import {
	ChevronRight,
	ChevronDown,
	File,
	Folder,
	Download,
	Loader2,
	RefreshCcw,
	FileText,
	FileCode,
	FileCog,
	Trash2,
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
import { WorkspaceEventMap } from "../../services/workspace/types";

interface FileTreeProps {
	onSelect: (file: StoredFile) => void;
	onRefresh?: () => void;
	projectId?: string;
}

export interface FileNode {
	id: string;
	name: string;
	type: "file" | "folder";
	contentType?: string;
	children?: FileNode[];
	file?: StoredFile;
}

export function FileTree({ onSelect, onRefresh, projectId }: FileTreeProps) {
	const [files, setFiles] = useState<FileNode[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		loadFiles();

		const handleFilesUpdated = () => {
			loadFiles();
			console.log("handleFilesUpdated");
		};

		const events = [
			"file:updated",
			"file:saved",
			"file:deleted",
			"workspace:cleared",
		] as (keyof WorkspaceEventMap)[];

		events.forEach((event) => {
			workspaceManager.on(event, handleFilesUpdated);
		});

		return () => {
			events.forEach((event) => {
				workspaceManager.off(event, handleFilesUpdated);
			});
		};
	}, [projectId]);

	async function loadFiles() {
		try {
			setLoading(true);
			const files = await workspaceManager.listFiles();
			const filteredFiles = projectId
				? files.filter((file) => file.path.startsWith(projectId))
				: files;

			console.log("filteredFiles", filteredFiles);
			console.log("projectId", projectId);
			const tree = buildFileTree(filteredFiles);
			setFiles(tree);
		} catch (error) {
			console.error("加载文件失败:", error);
		} finally {
			setLoading(false);
		}
	}

	function buildFileTree(files: StoredFile[]): FileNode[] {
		const root: Record<string, FileNode> = {};

		// First pass - create all nodes (directories and files)
		files.forEach((file) => {
			const parts = file.path.split("/").filter(Boolean);

			// Create nodes for each part of the path
			let currentPath = "";
			parts.forEach((part, index) => {
				currentPath = currentPath ? `${currentPath}/${part}` : part;
				const isLastPart = index === parts.length - 1;

				if (!root[currentPath]) {
					root[currentPath] = {
						id: isLastPart ? file.id : currentPath,
						name: part,
						type: file.metadata.isDirectory ? "folder" : "file",
						contentType: file.metadata.contentType,
						children: file.metadata.isDirectory ? [] : undefined,
						file: !file.metadata.isDirectory ? file : undefined,
					};
				}
			});
		});

		// Second pass - build the tree structure
		const buildTree = (parentPath: string = ""): FileNode[] => {
			const directChildren = Object.entries(root)
				.filter(([path]) => {
					if (parentPath === "") {
						return !path.includes("/");
					}
					const parts = path.split("/");
					const parent = parts.slice(0, -1).join("/");
					return parent === parentPath;
				})
				.map(([path, node]) => {
					if (node.type === "folder") {
						return {
							...node,
							children: buildTree(path),
						};
					}
					return node;
				});

			return directChildren.sort((a, b) => {
				if (a.type === b.type) return a.name.localeCompare(b.name);
				return a.type === "folder" ? -1 : 1;
			});
		};

		// Add some debugging
		const result = buildTree();

		return result;
	}

	const refresh = async () => {
		setLoading(true);
		try {
			await workspaceManager.listFiles();
			if (onRefresh) {
				onRefresh();
			}
		} finally {
			setLoading(false);
		}
	};

	const handleNodeSelect = (node: StoredFile) => {
		onSelect(node);
	};

	if (loading) {
		return (
			<div className="flex items-center justify-center p-4">
				<Loader2 className="h-6 w-6 animate-spin" />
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
			{loading ? (
				<div className="flex flex-col items-center justify-center p-4 text-muted-foreground">
					<Loader2 className="h-6 w-6 animate-spin" />
					<div className="mt-2 text-sm">加载中...</div>
				</div>
			) : (
				<div className="flex flex-col items-center justify-center p-4 text-muted-foreground">
					{File.length === 0 && <div className="text-sm">暂无文件</div>}
					<Button variant="ghost" size="sm" onClick={refresh} className="mt-2">
						<RefreshCcw className="mr-2 h-4 w-4" />
						刷新
					</Button>
				</div>
			)}
		</div>
	);
}

interface FileTreeNodeProps {
	node: FileNode & { children?: FileNode[] };
	onSelect: (file: StoredFile) => void;
	level: number;
}

function FileTreeNode({ node, onSelect, level }: FileTreeNodeProps) {
	const [isExpanded, setIsExpanded] = useState(false);
	const hasChildren =
		node.type === "folder" && node.children && node.children.length > 0;
	const paddingLeft = `${level * 12 + 4}px`;

	function getFileIcon() {
		if (node.type === "folder")
			return <Folder className="mr-2 h-4 w-4 shrink-0" />;

		switch (node.contentType) {
			case "plan":
				return <FileText className="mr-2 h-4 w-4 shrink-0" />;
			case "step":
				return <FileCog className="mr-2 h-4 w-4 shrink-0" />;
			case "final-result":
			case "reflection":
				return <FileCode className="mr-2 h-4 w-4 shrink-0" />;
			default:
				return <File className="mr-2 h-4 w-4 shrink-0" />;
		}
	}

	function getBadgeVariant() {
		switch (node.contentType) {
			case "plan":
				return "default";
			case "step":
				return "secondary";
			case "final-result":
				return "success";
			case "reflection":
				return "warning";
			default:
				return "outline";
		}
	}

	const handleExport = async (e: React.MouseEvent) => {
		e.stopPropagation();
		if (node.file) {
			try {
				const content = node.file.content;
				if (!content) {
					console.error("文件内容为空");
					return;
				}

				const blob = new Blob([content], { type: "text/plain" });
				const url = URL.createObjectURL(blob);
				const a = document.createElement("a");
				a.href = url;
				a.download = node.name;
				document.body.appendChild(a);
				a.click();
				document.body.removeChild(a);
				URL.revokeObjectURL(url);
			} catch (error) {
				console.error("导出文件失败:", error);
			}
		}
	};

	const handleDelete = async (e: React.MouseEvent) => {
		e.stopPropagation();
		if (node.file) {
			try {
				await workspaceManager.deleteFile(node.file.path);
				// 文件删除后会触发 file:deleted 事件，自动刷新列表
			} catch (error) {
				console.error("删除文件失败:", error);
			}
		}
	};

	return (
		<div>
			<ContextMenu>
				<ContextMenuTrigger>
					<div
						className="flex cursor-pointer items-center rounded-md px-2 py-1 hover:bg-accent"
						style={{ paddingLeft }}
						onClick={() => {
							if (node.type === "folder") {
								setIsExpanded(!isExpanded);
							} else if (node.file) {
								onSelect(node.file);
							}
						}}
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
						{getFileIcon()}
						<span className="text-sm">{node.name}</span>
						{node.file && node.contentType && (
							<Badge variant={getBadgeVariant()} className="ml-2 text-xs">
								{node.contentType}
							</Badge>
						)}
					</div>
				</ContextMenuTrigger>
				<ContextMenuContent>
					<ContextMenuItem onClick={handleExport}>
						<Download className="mr-2 h-4 w-4" />
						导出
					</ContextMenuItem>
					{node.type === "file" && (
						<ContextMenuItem
							onClick={handleDelete}
							className="text-destructive"
						>
							<Trash2 className="mr-2 h-4 w-4" />
							删除
						</ContextMenuItem>
					)}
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

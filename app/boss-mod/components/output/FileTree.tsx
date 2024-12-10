"use client";

import {
	ChevronRight,
	ChevronDown,
	File,
	Folder,
	Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { useState } from "react";

interface FileNode {
	id: string;
	name: string;
	type: "file" | "folder";
	children?: FileNode[];
}

const mockFiles: FileNode[] = [
	{
		id: "1",
		name: "技术方案概述.md",
		type: "file",
	},
	{
		id: "2",
		name: "架构设计",
		type: "folder",
		children: [
			{ id: "3", name: "系统架构图.md", type: "file" },
			{ id: "4", name: "技术栈选型.md", type: "file" },
		],
	},
	{
		id: "5",
		name: "实施计划.md",
		type: "file",
	},
];

interface FileTreeProps {
	onSelect: (fileId: string) => void;
}

export function FileTree({ onSelect }: FileTreeProps) {
	const stats = calculateStats(mockFiles);

	return (
		<div className="space-y-4 p-2">
			<div className="flex items-center space-x-2 px-2 text-sm text-muted-foreground">
				<span>{stats.folders} 个文件夹</span>
				<span>·</span>
				<span>{stats.files} 个文件</span>
			</div>

			<div>
				{mockFiles.map((node) => (
					<FileTreeNode key={node.id} node={node} onSelect={onSelect} />
				))}
			</div>
		</div>
	);
}

interface FileTreeNodeProps {
	node: FileNode;
	onSelect: (fileId: string) => void;
	level?: number;
}

function FileTreeNode({ node, onSelect, level = 0 }: FileTreeNodeProps) {
	const [isExpanded, setIsExpanded] = useState(true);
	const Icon = node.type === "folder" ? Folder : File;
	const hasChildren = node.type === "folder" && node.children?.length > 0;

	const handleExport = (e: React.MouseEvent) => {
		e.stopPropagation();
		// TODO: 实现文件导出逻辑
	};

	const toggleExpand = (e: React.MouseEvent) => {
		e.stopPropagation();
		setIsExpanded(!isExpanded);
	};

	return (
		<div>
			<ContextMenu>
				<ContextMenuTrigger>
					<div className="w-full">
						<div
							role="button"
							tabIndex={0}
							className="flex cursor-pointer items-center rounded-lg p-2 hover:bg-accent"
							onClick={() => node.type === "file" && onSelect(node.id)}
							onKeyDown={(e) => e.key === "Enter" && onSelect(node.id)}
						>
							<Icon className="mr-2 h-4 w-4 shrink-0" />
							<span className="truncate">{node.name}</span>
							{node.type === "folder" && node.children && (
								<Badge variant="outline" className="ml-2 text-xs">
									{node.children.length}
								</Badge>
							)}
						</div>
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

function calculateStats(nodes: FileNode[]) {
	let files = 0;
	let folders = 0;

	function traverse(node: FileNode) {
		if (node.type === "file") {
			files++;
		} else {
			folders++;
			node.children?.forEach(traverse);
		}
	}

	nodes.forEach(traverse);
	return { files, folders };
}

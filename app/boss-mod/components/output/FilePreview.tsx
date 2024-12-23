"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { useEffect, useState } from "react";
import { storage } from "../../services/storage/indexed-db";
import { StoredFile } from "../../services/storage/types";
import { Loader2 } from "lucide-react";

interface FilePreviewProps {
	selectedFile: StoredFile | null;
}

export function FilePreview({ selectedFile }: FilePreviewProps) {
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
				const loadedFile = await storage.readFile(selectedFile?.path ?? "");
				setFile(loadedFile);
			} catch (err) {
				setError(err instanceof Error ? err.message : "Failed to load file");
			} finally {
				setLoading(false);
			}
		}

		loadFile();
	}, [selectedFile]);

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

	return (
		<ScrollArea className="h-[calc(100vh-100px)]">
			<div className="p-4">
				<div className="mb-4">
					<h2 className="text-lg font-semibold">{file.metadata.title}</h2>
					<div className="text-sm text-muted-foreground">
						Last updated: {new Date(file.metadata.updated).toLocaleString()}
					</div>
				</div>
				<pre className="whitespace-pre-wrap">{file.content}</pre>
			</div>
		</ScrollArea>
	);
}

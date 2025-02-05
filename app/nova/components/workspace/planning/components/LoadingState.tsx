import { Loader2 } from "lucide-react";

export function LoadingState() {
	return (
		<div className="flex h-[200px] items-center justify-center">
			<div className="flex flex-col items-center space-y-4">
				<Loader2 className="h-8 w-8 animate-spin text-primary" />
				<p className="text-sm text-muted-foreground">加载中...</p>
			</div>
		</div>
	);
}

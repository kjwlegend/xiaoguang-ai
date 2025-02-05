export function ThinkingIndicator() {
	return (
		<div className="flex animate-pulse items-center space-x-2 text-muted-foreground">
			<div className="h-2 w-2 rounded-full bg-current" />
			<div className="animation-delay-200 h-2 w-2 rounded-full bg-current" />
			<div className="animation-delay-400 h-2 w-2 rounded-full bg-current" />
			<span className="text-sm">任务计划生成中...</span>
		</div>
	);
}

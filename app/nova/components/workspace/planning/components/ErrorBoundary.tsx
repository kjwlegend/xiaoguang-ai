import { Component, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertCircle, RefreshCw } from "lucide-react";

interface Props {
	children: ReactNode;
	fallback?: ReactNode;
}

interface State {
	hasError: boolean;
	error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
	constructor(props: Props) {
		super(props);
		this.state = { hasError: false, error: null };
	}

	static getDerivedStateFromError(error: Error): State {
		return { hasError: true, error };
	}

	handleRetry = () => {
		this.setState({ hasError: false, error: null });
	};

	render() {
		if (this.state.hasError) {
			return (
				this.props.fallback || (
					<Card className="p-6">
						<div className="flex flex-col items-center space-y-4">
							<AlertCircle className="h-12 w-12 text-destructive" />
							<div className="text-center">
								<h3 className="text-lg font-semibold">出现错误</h3>
								<p className="text-sm text-muted-foreground">
									{this.state.error?.message || "未知错误"}
								</p>
							</div>
							<Button onClick={this.handleRetry}>
								<RefreshCw className="mr-2 h-4 w-4" />
								重试
							</Button>
						</div>
					</Card>
				)
			);
		}

		return this.props.children;
	}
}

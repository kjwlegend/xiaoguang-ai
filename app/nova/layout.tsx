"use client";

import { cn } from "@/lib/utils";
import {
	ResizableHandle,
	ResizablePanel,
	ResizablePanelGroup,
} from "@/components/ui/resizable";
import { AgentControlPanel } from "./components/agent-control/AgentControlPanel";
import { OutputFilesPanel } from "./components/output/OutputFilesPanel";
import { WorkspaceProvider } from "./contexts/workspace";
import { ServicesProvider } from "./contexts/service-context";
import { WorkspaceActionsHandler } from "./contexts/WorkspaceActionsHandler";
import { WelcomeDialog } from "./components/welcome-dialog";

interface BossModLayoutProps {
	children: React.ReactNode;
}

export default function BossModLayout({ children }: BossModLayoutProps) {
	return (
		<ServicesProvider>
			<WorkspaceProvider>
				<WorkspaceActionsHandler />
				<WelcomeDialog />
				<div className="h-screen">
					<ResizablePanelGroup
						direction="horizontal"
						className="h-full bg-white"
					>
						{/* Left Panel - Agent Control */}
						<ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
							<div className="h-full border-r">
								<AgentControlPanel />
							</div>
						</ResizablePanel>

						<ResizableHandle />

						{/* Middle Panel - Main Workspace */}
						<ResizablePanel defaultSize={50}>
							<div className="h-full border-r">{children}</div>
						</ResizablePanel>

						<ResizableHandle />

						{/* Right Panel - Output Files */}
						<ResizablePanel defaultSize={30} minSize={20} maxSize={40}>
							<div className="h-full">
								<OutputFilesPanel />
							</div>
						</ResizablePanel>
					</ResizablePanelGroup>
				</div>
			</WorkspaceProvider>
		</ServicesProvider>
	);
}

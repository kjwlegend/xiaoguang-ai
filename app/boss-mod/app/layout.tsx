import { WorkspaceProvider } from "../contexts/workspace";
import { ServiceProvider } from "../contexts/service-context";
import { WorkspaceActionsHandler } from "../contexts/WorkspaceActionsHandler";

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<ServiceProvider>
			<WorkspaceProvider>
				<WorkspaceActionsHandler />
				{children}
			</WorkspaceProvider>
		</ServiceProvider>
	);
}

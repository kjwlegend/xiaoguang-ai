import {
	createContext,
	useContext,
	useEffect,
	useState,
	useCallback,
} from "react";
import { type WorkspaceState } from "../services/workspace/types";
import { workspaceManager } from "../services/workspace/manager";
import { StoredFile } from "../services/storage/types";
import { useWorkspaceActions } from "../hooks/useWorkspaceActions";

interface WorkspaceContextValue {
	state: WorkspaceState;
	updateState: (updates: Partial<WorkspaceState>) => Promise<void>;
	saveFile: (path: string, file: StoredFile) => Promise<void>;
	readFile: (path: string) => Promise<string>;
	listFiles: () => Promise<StoredFile[]>;
	clear: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
	const [state, setState] = useState<WorkspaceState>({
		goal: "",
		status: "thinking",
		taskSummary: "",
		constraints: {},
		projectId: "",
		thoughts: [],
		memories: [],
		actions: [],
		files: [],
		metadata: {},
		currentPlan: undefined,
		dailyUsage: 0,
		lastUpdateDate: new Date().toISOString(),
	});

	useEffect(() => {
		// 初始加载状态
		workspaceManager.getState().then(setState);

		// 监听状态更新
		const handleStateUpdate = (newState: WorkspaceState) => {
			setState(newState);
			console.log("newState", newState);
		};

		workspaceManager.on("state:updated", handleStateUpdate);
		workspaceManager.on("workspace:cleared", () => {
			setState({
				goal: "",
				status: "thinking",
				taskSummary: "",
				constraints: {},
				projectId: "",
				thoughts: [],
				memories: [],
				actions: [],
				files: [],
				metadata: {},
				currentPlan: undefined,
				dailyUsage: 0,
				lastUpdateDate: new Date().toISOString(),
			});
		});

		return () => {
			workspaceManager.off("state:updated", handleStateUpdate);
		};
	}, [workspaceManager.getState]);

	const value: WorkspaceContextValue = {
		state,
		updateState: workspaceManager.updateState.bind(workspaceManager),
		saveFile: workspaceManager.saveFile.bind(workspaceManager),
		readFile: workspaceManager.readFile.bind(workspaceManager),
		listFiles: workspaceManager.listFiles.bind(workspaceManager),
		clear: workspaceManager.clear.bind(workspaceManager),
	};

	return (
		<WorkspaceContext.Provider value={value}>
			{children}
		</WorkspaceContext.Provider>
	);
}

export function useWorkspace() {
	const context = useContext(WorkspaceContext);
	if (!context) {
		throw new Error("useWorkspace must be used within a WorkspaceProvider");
	}
	return context;
}

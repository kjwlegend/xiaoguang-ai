// hooks/usePlanningState.ts
import { useReducer, useCallback, useEffect } from "react";
import type { TaskNode } from "@/app/boss-mod/services/tasks/types";
import type { PlanningConstraints } from "../types";

const STORAGE_KEY = "planning_state";

// 会话状态类型
export interface ThinkingSession {
	id: string;
	goal: string;
	status: "thinking" | "paused" | "completed";
	thoughts: TaskNode[];
	taskSummary: string;
	constraints: PlanningConstraints;
}

// 规划状态接口
export interface PlanningState {
	isThinking: boolean;
	currentPrompt: string;
	analysisContent: string;
	lastGoal: string;
	session: ThinkingSession | null;
	constraints: PlanningConstraints;
}

// 规划动作类型
export type PlanningAction =
	| { type: "START_THINKING"; prompt: string }
	| { type: "STOP_THINKING" }
	| { type: "PAUSE_THINKING" }
	| { type: "RESUME_THINKING" }
	| { type: "UPDATE_SESSION"; session: ThinkingSession }
	| { type: "UPDATE_THOUGHTS"; thoughts: TaskNode[] }
	| { type: "CLEAR_SESSION" }
	| { type: "SET_GOAL"; goal: string }
	| { type: "SET_TASK_SUMMARY"; summary: string }
	| { type: "SET_CONSTRAINTS"; constraints: Partial<PlanningConstraints> }
	| { type: "SET_CURRENT_PROMPT"; prompt: string }
	| { type: "SET_ANALYSIS_CONTENT"; content: string }
	| { type: "APPEND_ANALYSIS_CONTENT"; content: string }
	| { type: "SET_IS_THINKING"; isThinking: boolean };

// 初始状态
const initialState: PlanningState = {
	isThinking: false,
	currentPrompt: "",
	analysisContent: "",
	lastGoal: "",
	session: null,
	constraints: {
		background: "",
		audience: "",
		language: "zh",
		style: "",
		customRequirements: "",
	},
};

// 从 localStorage 加载状态
function loadState(): PlanningState {
	if (typeof window === "undefined") return initialState;

	const saved = localStorage.getItem(STORAGE_KEY);
	if (!saved) return initialState;

	try {
		return JSON.parse(saved);
	} catch {
		return initialState;
	}
}

// 保存状态到 localStorage
function saveState(state: PlanningState) {
	if (typeof window === "undefined") return;
	localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// 状态reducer
function planningReducer(
	state: PlanningState,
	action: PlanningAction,
): PlanningState {
	switch (action.type) {
		case "START_THINKING":
			return {
				...state,
				isThinking: true,
				currentPrompt: action.prompt,
				session: state.session || {
					id: `session-${Date.now()}`,
					goal: action.prompt,
					status: "thinking",
					thoughts: [],
					taskSummary: "",
					constraints: state.constraints,
				},
			};

		case "STOP_THINKING":
			return {
				...state,
				isThinking: false,
				session: state.session
					? {
							...state.session,
							status: "completed",
						}
					: null,
			};

		case "PAUSE_THINKING":
			return {
				...state,
				isThinking: false,
				session: state.session
					? {
							...state.session,
							status: "paused",
						}
					: null,
			};

		case "RESUME_THINKING":
			return {
				...state,
				isThinking: true,
				session: state.session
					? {
							...state.session,
							status: "thinking",
						}
					: null,
			};

		case "UPDATE_SESSION":
			return {
				...state,
				session: action.session,
			};

		case "UPDATE_THOUGHTS":
			return {
				...state,
				session: state.session
					? {
							...state.session,
							thoughts: action.thoughts,
						}
					: null,
			};

		case "CLEAR_SESSION":
			return {
				...state,
				isThinking: false,
				currentPrompt: "",
				session: null,
			};

		case "SET_GOAL":
			return {
				...state,
				lastGoal: action.goal,
				session: state.session
					? {
							...state.session,
							goal: action.goal,
						}
					: null,
			};

		case "SET_TASK_SUMMARY":
			return {
				...state,
				session: state.session
					? {
							...state.session,
							taskSummary: action.summary,
						}
					: null,
			};

		case "SET_CONSTRAINTS":
			return {
				...state,
				constraints: {
					...state.constraints,
					...action.constraints,
				},
			};

		case "SET_CURRENT_PROMPT":
			return {
				...state,
				currentPrompt: action.prompt,
			};

		case "SET_ANALYSIS_CONTENT":
			return {
				...state,
				analysisContent: action.content,
			};

		case "APPEND_ANALYSIS_CONTENT":
			return {
				...state,
				analysisContent: state.analysisContent + action.content,
			};

		case "SET_IS_THINKING":
			return {
				...state,
				isThinking: action.isThinking,
			};

		default:
			return state;
	}
}

// Hook
export function usePlanningState() {
	const [state, dispatch] = useReducer(planningReducer, null, loadState);

	// 当状态改变时保存
	useEffect(() => {
		saveState(state);
	}, [state]);

	// 封装常用的dispatch操作
	const actions = {
		startThinking: useCallback((prompt: string) => {
			dispatch({ type: "START_THINKING", prompt });
		}, []),

		stopThinking: useCallback(() => {
			dispatch({ type: "STOP_THINKING" });
		}, []),

		pauseThinking: useCallback(() => {
			dispatch({ type: "PAUSE_THINKING" });
		}, []),

		resumeThinking: useCallback(() => {
			dispatch({ type: "RESUME_THINKING" });
		}, []),

		updateSession: useCallback((session: ThinkingSession) => {
			dispatch({ type: "UPDATE_SESSION", session });
		}, []),

		updateThoughts: useCallback((thoughts: TaskNode[]) => {
			dispatch({ type: "UPDATE_THOUGHTS", thoughts });
		}, []),

		clearSession: useCallback(() => {
			dispatch({ type: "CLEAR_SESSION" });
		}, []),

		setGoal: useCallback((goal: string) => {
			dispatch({ type: "SET_GOAL", goal });
		}, []),

		setTaskSummary: useCallback((summary: string) => {
			dispatch({ type: "SET_TASK_SUMMARY", summary });
		}, []),

		setConstraints: useCallback((constraints: Partial<PlanningConstraints>) => {
			dispatch({ type: "SET_CONSTRAINTS", constraints });
		}, []),

		setCurrentPrompt: useCallback((prompt: string) => {
			dispatch({ type: "SET_CURRENT_PROMPT", prompt });
		}, []),

		setAnalysisContent: useCallback((content: string) => {
			dispatch({ type: "SET_ANALYSIS_CONTENT", content });
		}, []),

		appendAnalysisContent: useCallback((content: string) => {
			dispatch({ type: "APPEND_ANALYSIS_CONTENT", content });
		}, []),

		setIsThinking: useCallback((isThinking: boolean) => {
			dispatch({ type: "SET_IS_THINKING", isThinking });
		}, []),
	};

	return {
		state,
		actions,
	};
}

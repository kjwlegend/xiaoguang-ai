import { useCallback } from "react";
import type { TaskNode } from "@/app/boss-mod/services/tasks/types";
import type { ThinkingSession } from "./usePlanningState";

interface UseThoughtManagementProps {
	session: ThinkingSession | null;
	updateThoughts: (thoughts: TaskNode[]) => void;
}

export function useThoughtManagement({
	session,
	updateThoughts,
}: UseThoughtManagementProps) {
	// 添加新的思维节点
	const addThought = useCallback(
		(parentId: string | null, thought: Omit<TaskNode, "id" | "timestamp">) => {
			if (!session) return;

			const newThought: TaskNode = {
				...thought,
				id: `thought-${Date.now()}`,
				timestamp: new Date().toISOString(),
			};

			const updateThoughtTree = (
				nodes: TaskNode[],
				parentId: string | null,
				newNode: TaskNode,
			): TaskNode[] => {
				if (!parentId) {
					return [...nodes, newNode];
				}

				return nodes.map((node) => {
					if (node.id === parentId) {
						return {
							...node,
							children: [...(node.children || []), newNode],
						};
					}
					if (node.children) {
						return {
							...node,
							children: updateThoughtTree(node.children, parentId, newNode),
						};
					}
					return node;
				});
			};

			const updatedThoughts = updateThoughtTree(
				session.thoughts,
				parentId,
				newThought,
			);
			updateThoughts(updatedThoughts);
		},
		[session, updateThoughts],
	);

	// 更新思维节点
	const updateThought = useCallback(
		(thoughtId: string, updates: Partial<TaskNode>) => {
			if (!session) return;

			const updateNode = (nodes: TaskNode[]): TaskNode[] => {
				return nodes.map((node) => {
					if (node.id === thoughtId) {
						return { ...node, ...updates };
					}
					if (node.children) {
						return {
							...node,
							children: updateNode(node.children),
						};
					}
					return node;
				});
			};

			const updatedThoughts = updateNode(session.thoughts);
			updateThoughts(updatedThoughts);
		},
		[session, updateThoughts],
	);

	// 删除思维节点
	const removeThought = useCallback(
		(thoughtId: string) => {
			if (!session) return;

			const removeNode = (nodes: TaskNode[]): TaskNode[] => {
				return nodes
					.filter((node) => node.id !== thoughtId)
					.map((node) => {
						if (node.children) {
							return {
								...node,
								children: removeNode(node.children),
							};
						}
						return node;
					});
			};

			const updatedThoughts = removeNode(session.thoughts);
			updateThoughts(updatedThoughts);
		},
		[session, updateThoughts],
	);

	// 获取思维节点层级
	const getThoughtHierarchy = useCallback(() => {
		return session?.thoughts || [];
	}, [session]);

	// 获取特定思维节点
	const getThought = useCallback(
		(thoughtId: string): TaskNode | null => {
			if (!session) return null;

			const findThought = (nodes: TaskNode[]): TaskNode | null => {
				for (const node of nodes) {
					if (node.id === thoughtId) return node;
					if (node.children) {
						const found = findThought(node.children);
						if (found) return found;
					}
				}
				return null;
			};

			return findThought(session.thoughts);
		},
		[session],
	);

	return {
		addThought,
		updateThought,
		removeThought,
		getThoughtHierarchy,
		getThought,
	};
}

"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlanningView } from "./components/workspace/planning/PlanningView";
import { MemoryView } from "./components/workspace/MemoryView";
import { ActionsView } from "./components/workspace/ActionsView";

export default function BossModPage() {
	return (
		<div className="flex h-full flex-col overflow-y-auto bg-white">
			<Tabs defaultValue="planning" className="flex-1">
				<div className="sticky top-0 z-10 border-b bg-background px-4">
					<TabsList>
						<TabsTrigger value="planning">规划</TabsTrigger>
						<TabsTrigger value="memory">记忆</TabsTrigger>
						<TabsTrigger value="actions">行动</TabsTrigger>
					</TabsList>
				</div>

				<TabsContent value="planning" className="flex-1 overflow-y-auto">
					<PlanningView />
				</TabsContent>

				<TabsContent value="memory" className="flex-1 overflow-y-auto">
					<MemoryView />
				</TabsContent>

				<TabsContent value="actions" className="flex-1 overflow-y-auto">
					<ActionsView />
				</TabsContent>
			</Tabs>
		</div>
	);
}

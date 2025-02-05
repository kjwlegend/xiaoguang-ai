// app/boss-mod/contexts/service-context.tsx
"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
	serviceManager,
	type ServiceManager,
} from "../services/service-manager";
import { useUserStore } from "@/app/store";

interface ServicesContextValue {
	services: ServiceManager;
	isReady: boolean;
}

const ServicesContext = createContext<ServicesContextValue | null>(null);

export function ServicesProvider({ children }: { children: React.ReactNode }) {
	const [isReady, setIsReady] = useState(false);
	const user = useUserStore.getState().user;

	useEffect(() => {
		let isMounted = true;

		async function initializeServices() {
			try {
				await serviceManager.initialize({
					user: user,
				});
				if (isMounted) {
					setIsReady(true);
				}
			} catch (error) {
				console.error("服务初始化失败:", error);
			}
		}

		initializeServices();

		return () => {
			isMounted = false;
			// serviceManager.cleanup();
		};
	}, []);

	if (!isReady) {
		return <div>服务正在初始化...</div>; // 或使用加载组件
	}

	return (
		<ServicesContext.Provider value={{ services: serviceManager, isReady }}>
			{children}
		</ServicesContext.Provider>
	);
}

export function useServices() {
	const context = useContext(ServicesContext);
	if (!context) {
		throw new Error("useServices must be used within ServicesProvider");
	}
	return context;
}

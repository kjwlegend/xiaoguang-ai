// app/boss-mod/contexts/service-context.tsx
"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
	serviceManager,
	type ServiceManager,
} from "../services/service-manager";

interface ServicesContextValue {
	services: ServiceManager;
	isReady: boolean;
}

const ServicesContext = createContext<ServicesContextValue | null>(null);

export function ServicesProvider({ children }: { children: React.ReactNode }) {
	const [isReady, setIsReady] = useState(false);

	useEffect(() => {
		// 初始化服务
		serviceManager.initialize().then(() => {
			setIsReady(true);
		});

		return () => {
			serviceManager.cleanup();
		};
	}, []);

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

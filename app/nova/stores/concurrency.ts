import { create } from "zustand";
import { useUserStore } from "@/app/store/user";

interface ConcurrencyStore {
	maxConcurrency: number;
	currentConcurrency: number;
	setCurrentConcurrency: (value: number) => void;
	updateMaxConcurrency: () => void;
}

export const useConcurrencyStore = create<ConcurrencyStore>((set) => ({
	maxConcurrency: 1,
	currentConcurrency: 1,
	setCurrentConcurrency: (value) => set({ currentConcurrency: value }),
	updateMaxConcurrency: () => {
		const membershipLevel = useUserStore.getState().user.membership_level;
		const maxValue = parseInt(membershipLevel) > 1 ? 2 : 1;
		set({ maxConcurrency: maxValue });
	},
}));

import type { Config } from "jest";
import nextJest from "next/jest";
import { resolve } from "path";

const createJestConfig = nextJest({
	dir: "./",
});

const config: Config = {
	moduleNameMapper: {
		"^@/app/(.*)$": resolve(__dirname, "./app/$1"),
	},
	testEnvironment: "jsdom",
	setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
	testMatch: ["**/*.test.ts", "**/*.test.tsx"],
};

export default createJestConfig(config);

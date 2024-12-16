import { AppMapping, api, apiGet, apiPut } from "./api";

// 定义更新用户信息的参数接口
export interface UpdateUserParams {
	username?: string; // 可选字段
	nickname?: string;
	birthday?: string;
	zodiac?: string;
	interests?: string[];
}

const appnamespace = AppMapping.tarot;

export const resetTarotBalance = api(appnamespace, "/reset-tarot-balance/");
export const getTarotBalance = apiGet(appnamespace, "/get-tarot-balance/");
export const decrementTarotBalance = api(
	appnamespace,
	"/decrement-tarot-balance/",
);
export const incrementTarotBalance = api(
	appnamespace,
	"/increment-tarot-balance/",
);

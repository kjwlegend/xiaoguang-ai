import { AppMapping, api } from "./api";

// 定义接口
export interface RegisterParams {
	username: string;
	password: string;
	nickname?: string;
	gender?: string;
	mobile: string;
	email: string;
	inviter_code?: string;
}

export interface RegisterResult {
	token: string;
	status: string;
	data: object;
}

interface ChangePasswordParams {
	email: string;
	reset_code: string;
	new_password: string;
}

interface LoginParams {
	username: string;
	password: string;
}

const appnamespace = AppMapping.user;

export const register = api(appnamespace, "/register/");
export const login = api(appnamespace, "/login/");
export const generatePasswordResetCode = api(
	appnamespace,
	"/generate-password-reset-code/",
);
export const resetPassword = api(appnamespace, "/reset-password/");
export const logout = api(appnamespace, "/logout/");

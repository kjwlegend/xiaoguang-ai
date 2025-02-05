import { type Tool } from "../types";
import axios from "axios";

// IP 定位工具
export const ipLocationTool: Tool = {
	id: "location_ip",
	name: "IP Location",
	description: "Get location information from IP address",
	category: "location",
	parameters: {
		type: "object",
		properties: {
			ip: {
				type: "string",
				description: "IP address (optional, uses request IP if not provided)",
			},
		},
		required: ["ip"],
	},
	validate: (params) => {
		if (params.ip) {
			// 简单的 IP 格式验证
			const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
			return ipRegex.test(params.ip);
		}
		return true;
	},
	execute: async (params) => {
		const url = params.ip
			? `https://ipapi.co/${params.ip}/json/`
			: "https://ipapi.co/json/";
		// 使用 ipapi.co 的免费服务
		const response = await axios.get(url);
		return {
			city: response.data.city,
			region: response.data.region,
			country: response.data.country_name,
			latitude: response.data.latitude,
			longitude: response.data.longitude,
			timezone: response.data.timezone,
		};
	},
};

// 天气查询工具
export const weatherTool: Tool = {
	id: "weather_forecast",
	name: "Weather Forecast",
	description: "Get weather forecast for a location",
	category: "weather",
	parameters: {
		type: "object",
		properties: {
			latitude: {
				type: "number",
				description: "Location latitude",
			},
			longitude: {
				type: "number",
				description: "Location longitude",
			},
			days: {
				type: "number",
				description: "Number of days to forecast (1-7)",
			},
		},
		required: ["latitude", "longitude"],
	},
	validate: (params) => {
		return (
			typeof params.latitude === "number" &&
			typeof params.longitude === "number" &&
			(!params.days || (params.days >= 1 && params.days <= 7))
		);
	},
	execute: async (params) => {
		// 使用 Open-Meteo 的免费 API
		const response = await axios.get("https://api.open-meteo.com/v1/forecast", {
			params: {
				latitude: params.latitude,
				longitude: params.longitude,
				daily: [
					"temperature_2m_max",
					"temperature_2m_min",
					"precipitation_probability_mean",
					"weathercode",
				],
				timezone: "auto",
				forecast_days: params.days || 3,
			},
		});

		// 将天气代码转换为可读描述
		const weatherCodes: Record<number, string> = {
			0: "晴天",
			1: "多云",
			2: "阴天",
			3: "阴天",
			45: "雾",
			48: "霾",
			51: "小毛毛雨",
			53: "毛毛雨",
			55: "大毛毛雨",
			61: "小雨",
			63: "中雨",
			65: "大雨",
			71: "小雪",
			73: "中雪",
			75: "大雪",
			95: "雷雨",
		};

		// 处理返回数据
		const daily = response.data.daily;
		return {
			forecast: daily.time.map((date: string, index: number) => ({
				date,
				maxTemp: daily.temperature_2m_max[index],
				minTemp: daily.temperature_2m_min[index],
				precipitation: daily.precipitation_probability_mean[index],
				weather: weatherCodes[daily.weathercode[index]] || "未知天气",
			})),
		};
	},
};

// 城市名称转经纬度工具
export const geocodingTool: Tool = {
	id: "geocoding",
	name: "Geocoding",
	description: "Get coordinates from city name",
	category: "location",
	parameters: {
		type: "object",
		properties: {
			city: {
				type: "string",
				description: "City name",
			},
			country: {
				type: "string",
				description: "Country code (optional, e.g., CN, US)",
			},
		},
		required: ["city"],
	},
	validate: (params) => {
		return typeof params.city === "string" && params.city.length > 0;
	},
	execute: async (params) => {
		const query = params.country
			? `${params.city}, ${params.country}`
			: params.city;

		const response = await axios.get("/api/utils/geocoding", {
			params: {
				query: query,
			},
		});

		if (!response.data.features?.length) {
			throw new Error("Location not found");
		}

		const feature = response.data.features[0];

		return {
			longitude: feature.center[0],
			latitude: feature.center[1],
			displayName: feature.place_name,
		};
	},
};

// 更新组合工具的参数定义
export const locationWeatherTool: Tool = {
	id: "weather_location",
	name: "Location Weather",
	description: "Get weather forecast by IP or city name",
	category: "weather",
	parameters: {
		type: "object",
		properties: {
			ip: {
				type: "string",
				description: "IP address (optional)",
			},
			city: {
				type: "string",
				description: "City name (optional)",
			},
			country: {
				type: "string",
				description: "Country code (optional)",
			},
			days: {
				type: "number",
				description: "Number of days to forecast (1-7)",
			},
		},
		required: [""],
	},
	validate: (params) => {
		return !params.days || (params.days >= 1 && params.days <= 7);
	},
	execute: async (params) => {
		let latitude: number;
		let longitude: number;
		let locationInfo: any;

		// 优先使用城市名称查询
		if (params.city) {
			const geoData = await geocodingTool.execute({
				city: params.city,
				country: params.country,
			});
			latitude = geoData.latitude;
			longitude = geoData.longitude;
			locationInfo = {
				displayName: geoData.displayName,
			};
		} else {
			// 回退到 IP 定位
			const location = await ipLocationTool.execute({ ip: params.ip });
			latitude = location.latitude;
			longitude = location.longitude;
			locationInfo = {
				city: location.city,
				region: location.region,
				country: location.country,
			};
		}

		// 获取天气预报
		const weather = await weatherTool.execute({
			latitude,
			longitude,
			days: params.days || 3,
		});

		return {
			location: locationInfo,
			forecast: weather.forecast,
		};
	},
};

// 更新导出的工具集
export const weatherTools = [locationWeatherTool, geocodingTool];

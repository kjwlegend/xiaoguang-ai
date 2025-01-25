interface KeyConfig {
	key: string;
	lastUsed: number;
	usageCount: number;
	resetTime: number;
	maxUsage: number;
}

export class ApiKeyManager {
	private keys: KeyConfig[] = [];
	private currentIndex = 0;

	constructor(
		apiKeys: string,
		private maxUsagePerMin: number = 5,
		private resetIntervalMs: number = 60000,
	) {
		this.keys = apiKeys.split(",").map((key) => ({
			key: key.trim(),
			lastUsed: 0,
			usageCount: 0,
			resetTime: Date.now(),
			maxUsage: this.maxUsagePerMin,
		}));
	}

	getNextKey(): string {
		const now = Date.now();
		let attempts = 0;

		while (attempts < this.keys.length) {
			const keyConfig = this.keys[this.currentIndex];

			// 重置计数器
			if (now - keyConfig.resetTime >= this.resetIntervalMs) {
				keyConfig.usageCount = 0;
				keyConfig.resetTime = now;
			}

			// 如果当前 key 未超限制，使用它
			if (keyConfig.usageCount < keyConfig.maxUsage) {
				keyConfig.usageCount++;
				keyConfig.lastUsed = now;
				return keyConfig.key;
			}

			// 尝试下一个 key
			this.currentIndex = (this.currentIndex + 1) % this.keys.length;
			attempts++;
		}

		throw new Error("All API keys have reached their rate limits");
	}
}

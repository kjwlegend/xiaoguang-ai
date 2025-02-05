interface RetryConfig {
	maxAttempts: number;
	delayMs: number;
	backoffFactor: number;
	shouldRetry?: (error: Error) => boolean;
}

export async function withRetry<T>(
	operation: () => Promise<T>,
	config: RetryConfig,
): Promise<T> {
	let lastError: Error | null = null;
	let delay = config.delayMs;

	for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
		try {
			return await operation();
		} catch (error) {
			lastError = error as Error;

			if (config.shouldRetry && !config.shouldRetry(lastError)) {
				throw lastError;
			}

			if (attempt === config.maxAttempts) {
				throw lastError;
			}

			await new Promise((resolve) => setTimeout(resolve, delay));
			delay *= config.backoffFactor;
		}
	}

	throw lastError;
}

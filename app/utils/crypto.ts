import CryptoJS from "crypto-js";

interface CryptoUtils {
	// 加密密钥，可以从环境变量获取
	readonly secretKey: string;

	// 加密方法
	encrypt(data: any): string;

	// 解密方法
	decrypt<T>(encryptedData: string): T;
}

export const cryptoUtils: CryptoUtils = {
	secretKey:
		process.env.NEXT_PUBLIC_CRYPTO_KEY ||
		"this-is-a-super-complicated-key-and-you-will-never-guess-it",

	encrypt(data: any): string {
		try {
			const jsonStr = JSON.stringify(data);
			return CryptoJS.AES.encrypt(jsonStr, this.secretKey).toString();
		} catch (error) {
			console.error("Encryption failed:", error);
			throw new Error("Failed to encrypt data");
		}
	},

	decrypt<T>(encryptedStr: string): T {
		try {
			if (!encryptedStr) {
				throw new Error("No encrypted data provided");
			}
			// 解密
			const decrypted = CryptoJS.AES.decrypt(encryptedStr, this.secretKey);
			// 转换为字符串
			const jsonStr = decrypted.toString(CryptoJS.enc.Utf8);
			// 解析 JSON
			return JSON.parse(jsonStr);
		} catch (error) {
			console.error("Decryption failed:", error);
			throw new Error("Failed to decrypt data");
		}
	},
};

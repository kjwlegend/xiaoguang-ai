import { AES, enc } from "crypto-js";

const ENCRYPTION_KEY =
	process.env.NEXT_PUBLIC_ENCRYPTION_KEY || "your-fallback-key";

export const encryption = {
	// 加密消息
	encrypt(text: string) {
		return AES.encrypt(text, ENCRYPTION_KEY).toString();
	},

	// 解密消息
	decrypt(ciphertext: string) {
		const bytes = AES.decrypt(ciphertext, ENCRYPTION_KEY);
		return bytes.toString(enc.Utf8);
	},

	// 加密整个消息数组
	encryptMessages(messages: any[]) {
		return messages.map((msg) => ({
			...msg,
			content: this.encrypt(
				typeof msg.content === "string"
					? msg.content
					: JSON.stringify(msg.content),
			),
		}));
	},

	// 解密整个消息数组
	decryptMessages(messages: any[]) {
		return messages.map((msg) => ({
			...msg,
			content: this.decrypt(msg.content),
		}));
	},
};

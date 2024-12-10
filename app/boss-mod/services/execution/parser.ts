import { type ExecutionStep } from "./types";

interface AnalysisResult {
	plan: ExecutionStep[];
	requiredTools: string[];
	estimatedSteps: number;
}

export function parseAnalysisResponse(content: string): {
	plan: ExecutionStep[];
	requiredTools: string[];
	estimatedSteps: number;
} {
	try {
		console.log("\n=== Analysis Response Parsing Started ===");
		console.log("Raw Content:", content);

		// 1. 尝试从响应中提取 JSON
		const jsonMatch =
			content.match(/```json\n([\s\S]*?)\n```/) || content.match(/\{[\s\S]*\}/);

		if (!jsonMatch) {
			console.error("❌ JSON Extraction Failed");
			console.error("Content format:", content.slice(0, 100) + "...");
			throw new Error("Invalid response format: No JSON found");
		}
		console.log("✅ JSON Pattern Found");

		// 2. 解析 JSON
		const jsonContent = jsonMatch[1] || jsonMatch[0];
		console.log("Extracted JSON:", jsonContent);

		const parsed = JSON.parse(jsonContent);
		console.log("✅ JSON Parsed Successfully");
		console.log("Parsed Structure:", {
			hasPlan: !!parsed.plan,
			planLength: parsed.plan?.length,
			hasTools: !!parsed.requiredTools,
			hasSteps: !!parsed.estimatedSteps,
		});

		// 3. 验证必要字段
		if (!parsed.plan || !Array.isArray(parsed.plan)) {
			console.error("❌ Plan Validation Failed");
			console.error("Parsed Content:", parsed);
			throw new Error("Invalid plan structure");
		}
		console.log("✅ Plan Structure Valid");

		// 4. 转换并验证每个步骤
		console.log("\n=== Processing Steps ===");
		const plan = parsed.plan.map((step: any, index: number) => {
			console.log(`\nProcessing Step ${index + 1}:`);
			console.log("Original Step:", step);

			const processedStep = {
				id: step.id || `step-${index + 1}`,
				type: step.type || "action",
				action: step.action,
				status: "pending",
				input: step.input || {},
				output: null,
				tools: step.tools || [],
				expectedOutcome: step.expectedOutcome,
			};

			console.log("Processed Step:", processedStep);
			return processedStep;
		});

		console.log("\n=== Final Result ===");
		const result = {
			plan,
			requiredTools: parsed.requiredTools || [],
			estimatedSteps: parsed.estimatedSteps || plan.length,
		};
		console.log("Final Output:", result);
		console.log("=== Analysis Response Parsing Completed ===\n");

		return result;
	} catch (error) {
		console.error("\n=== Analysis Response Parsing Failed ===");
		console.error(
			"Error Type:",
			error instanceof Error ? error.constructor.name : typeof error,
		);
		console.error(
			"Error Message:",
			error instanceof Error ? error.message : String(error),
		);
		console.error("Raw Content:", content);
		console.error("=== Error Details End ===\n");

		throw new Error(
			`Failed to parse analysis response: ${error instanceof Error ? error.message : String(error)}`,
		);
	}
}

interface ReflectionResult {
	success: boolean;
	quality: {
		score: number;
		strengths: string[];
		weaknesses: string[];
	};
	improvements: Array<{
		type: "process" | "output" | "efficiency";
		description: string;
		priority: "high" | "medium" | "low";
	}>;
	learnings: Array<{
		concept: string;
		context: string;
		importance: number;
	}>;
	needsReplanning: boolean;
	replanningReason?: string;
}

export function parseReflectionResponse(content: string): ReflectionResult {
	try {
		console.log("\n=== Reflection Response Parsing Started ===");
		console.log("Raw Content:", content);

		// 1. 提取 JSON
		const jsonMatch =
			content.match(/```json\n([\s\S]*?)\n```/) || content.match(/\{[\s\S]*\}/);

		if (!jsonMatch) {
			console.error("❌ JSON Extraction Failed");
			throw new Error("Invalid reflection format: No JSON found");
		}
		console.log("✅ JSON Pattern Found");

		// 2. 解析 JSON
		const parsed = JSON.parse(jsonMatch[1] || jsonMatch[0]);
		console.log("✅ JSON Parsed Successfully");

		// 3. 验证必要字段
		const requiredFields = [
			"success",
			"quality",
			"improvements",
			"learnings",
			"needsReplanning",
		];
		const missingFields = requiredFields.filter((field) => !(field in parsed));

		if (missingFields.length > 0) {
			throw new Error(`Missing required fields: ${missingFields.join(", ")}`);
		}
		console.log("✅ Required Fields Present");

		// 4. 验证数据类型
		if (typeof parsed.success !== "boolean") {
			throw new Error("Invalid success value");
		}
		if (!Array.isArray(parsed.improvements)) {
			throw new Error("Invalid improvements format");
		}
		if (!Array.isArray(parsed.learnings)) {
			throw new Error("Invalid learnings format");
		}

		console.log("✅ Data Types Valid");
		console.log("\nParsed Result:", parsed);
		console.log("=== Reflection Response Parsing Completed ===\n");

		return parsed;
	} catch (error) {
		console.error("\n=== Reflection Response Parsing Failed ===");
		console.error(
			"Error Type:",
			error instanceof Error ? error.constructor.name : typeof error,
		);
		console.error(
			"Error Message:",
			error instanceof Error ? error.message : String(error),
		);
		console.error("Raw Content:", content);
		console.error("=== Error Details End ===\n");

		// 返回默认值而不是抛出错误，确保流程可以继续
		return {
			success: false,
			quality: {
				score: 0,
				strengths: [],
				weaknesses: ["Failed to parse reflection response"],
			},
			improvements: [
				{
					type: "process",
					description: "Improve response parsing reliability",
					priority: "high",
				},
			],
			learnings: [
				{
					concept: "Error Handling",
					context: "Response parsing failure",
					importance: 5,
				},
			],
			needsReplanning: true,
			replanningReason: "Failed to parse reflection response",
		};
	}
}

import { NextRequest, NextResponse } from "next/server";
import { getServerSideConfig } from "../config/server";
import { DEFAULT_MODELS, OPENAI_BASE_URL } from "../constant";
import { collectModelTable } from "../utils/model";
import { makeAzurePath } from "../azure";
import { encryption } from "../utils/encryption";

const serverConfig = getServerSideConfig();

export async function requestOpenai(req: NextRequest) {
	const controller = new AbortController();

	let authValue = req.headers.get("Authorization") ?? "";
	let authHeaderName = serverConfig.isAzure ? "api-key" : "Authorization";
	if (serverConfig.isAzure) {
		authValue =
			req.headers
				.get("Authorization")
				?.trim()
				.replaceAll("Bearer ", "")
				.trim() ?? "";

		authHeaderName = "api-key";
	} else {
		authValue = req.headers.get("Authorization") ?? "";
		authHeaderName = "Authorization";
	}

	let path = `${req.nextUrl.pathname}${req.nextUrl.search}`.replaceAll(
		"/api/openai/",
		"",
	);

	let baseUrl =
		serverConfig.azureUrl || serverConfig.baseUrl || OPENAI_BASE_URL;

	if (!baseUrl.startsWith("http")) {
		baseUrl = `https://${baseUrl}`;
	}

	if (baseUrl.endsWith("/")) {
		baseUrl = baseUrl.slice(0, -1);
	}

	// console.log("[Proxy] ", path);
	// console.log("[Base Url]", baseUrl);
	// console.log("[Org ID]", serverConfig.openaiOrgId);

	const timeoutId = setTimeout(
		() => {
			controller.abort();
		},
		10 * 60 * 1000,
	);

	if (serverConfig.isAzure) {
		if (!serverConfig.azureApiVersion) {
			return NextResponse.json({
				error: true,
				message: `missing AZURE_API_VERSION in server env vars`,
			});
		}
		path = makeAzurePath(path, serverConfig.azureApiVersion);
	}

	const clonedBody = await req.text();
	const jsonBody = JSON.parse(clonedBody) as { model?: string };
	if (serverConfig.isAzure) {
		baseUrl = `${baseUrl}/${jsonBody.model}`;
	}

	const fetchUrl = `${baseUrl}/${path}`;
	const fetchOptions: RequestInit = {
		headers: {
			"Content-Type": "application/json",
			"Cache-Control": "no-store",
			[authHeaderName]: authValue,
			...(serverConfig.openaiOrgId && {
				"OpenAI-Organization": serverConfig.openaiOrgId,
			}),
			"User-Info": "test",
		},
		method: req.method,
		body: clonedBody,
		// to fix #2485: https://stackoverflow.com/questions/55920957/cloudflare-worker-typeerror-one-time-use-body
		redirect: "manual",
		// @ts-ignore
		duplex: "half",
		signal: controller.signal,
	};

	// #1815 try to refuse gpt4 request
	if (serverConfig.customModels && clonedBody) {
		try {
			const modelTable = collectModelTable(DEFAULT_MODELS);
			const clonedBody = await req.text();
			fetchOptions.body = clonedBody;

			const jsonBody = JSON.parse(clonedBody) as { model?: string };

			// not undefined and is false
			if (modelTable[jsonBody?.model ?? ""] === false) {
				return NextResponse.json(
					{
						error: true,
						message: `you are not allowed to use ${jsonBody?.model} model`,
					},
					{
						status: 403,
					},
				);
			}
		} catch (e) {
			console.error("[OpenAI] gpt4 filter", e);
		}
	}

	try {
		const res = await fetch(fetchUrl, fetchOptions);

		// to prevent browser prompt for credentials
		const newHeaders = new Headers(res.headers);
		newHeaders.delete("www-authenticate");
		// to disable nginx buffering
		newHeaders.set("X-Accel-Buffering", "no");

		// The latest version of the OpenAI API forced the content-encoding to be "br" in json response
		// So if the streaming is disabled, we need to remove the content-encoding header
		// Because Vercel uses gzip to compress the response, if we don't remove the content-encoding header
		// The browser will try to decode the response with brotli and fail
		newHeaders.delete("content-encoding");

		return new Response(res.body, {
			status: res.status,
			statusText: res.statusText,
			headers: newHeaders,
		});
	} finally {
		clearTimeout(timeoutId);
	}
}

// export midjourney request
// baseurl = https://mj.xiaoguang.fun
// path = [
// /mj/submit/imagine
// ]

export async function requestMidjourney(req: NextRequest) {
	const controller = new AbortController();

	let baseUrl = "https://mj.xiaoguang.fun";
	// console.log("[Proxy] ", req.nextUrl);
	let path = `${req.nextUrl.pathname}${req.nextUrl.search}`.replaceAll(
		"/api/midjourney/",
		"",
	);

	if (!baseUrl.startsWith("http")) {
		baseUrl = `https://${baseUrl}`;
	}

	if (baseUrl.endsWith("/")) {
		baseUrl = baseUrl.slice(0, -1);
	}

	console.log("[MJ Proxy] ", path);
	console.log("[Base Url]", baseUrl);

	const timeoutId = setTimeout(
		() => {
			controller.abort();
		},
		10 * 60 * 1000,
	);

	const fetchUrl = `${baseUrl}/${path}`;
	const fetchOptions: RequestInit = {
		headers: {
			"Content-Type": "application/json",
			"Cache-Control": "no-store",
			"User-Info": "test",
			"mj-api-secret": "",
		},
		method: req.method,
		body: req.body,
		redirect: "manual",
		// @ts-ignore
		duplex: "half",
		signal: controller.signal,
	};

	try {
		const res = await fetch(fetchUrl, fetchOptions);

		// to prevent browser prompt for credentials
		const newHeaders = new Headers(res.headers);
		newHeaders.delete("www-authenticate");
		// to disable nginx buffering
		newHeaders.set("X-Accel-Buffering", "no");

		return new Response(res.body, {
			status: res.status,
			statusText: res.statusText,
			headers: newHeaders,
		});
	} finally {
		clearTimeout(timeoutId);
	}
}

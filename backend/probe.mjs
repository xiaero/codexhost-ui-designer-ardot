import { decodeJwtExpiry } from "./workbuddy.mjs";

export const DEFAULT_ARDOT_URL = "https://ardot.tencent.com/mcp";

export function normalizeArdotUrl(raw) {
  const value = String(raw || "").trim() || DEFAULT_ARDOT_URL;
  const parsed = new URL(value);
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("Ardot 端点必须是 http(s) URL");
  }
  return parsed.toString();
}

function parseMcpBody(text) {
  const trimmed = text.trim();
  if (!trimmed) {
    return null;
  }
  if (trimmed.startsWith("{")) {
    return JSON.parse(trimmed);
  }
  for (const line of trimmed.split(/\r?\n/)) {
    if (line.startsWith("data:")) {
      const payload = line.slice(5).trim();
      if (payload && payload !== "[DONE]") {
        return JSON.parse(payload);
      }
    }
  }
  return null;
}

async function postMcpRpc(url, authorization, method, params) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      ...(authorization ? { authorization } : {}),
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: Date.now(),
      method,
      params,
    }),
    signal: AbortSignal.timeout(15000),
  });
  const text = await response.text();
  return { response, text };
}

export async function testArdotEndpoint(url, authorization) {
  const { response, text } = await postMcpRpc(url, authorization, "initialize", {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "codexhost-ui-designer-ardot", version: "1.0.0" },
  });

  if (response.status === 401 || response.status === 403) {
    return {
      ok: false,
      reachable: true,
      status: response.status,
      needsLogin: true,
      message: "端点在线，但当前凭证无效或已过期；请重新同步 WorkBuddy 凭证或重新登录",
      resourceMetadata: response.headers.get("www-authenticate") || null,
    };
  }
  if (!response.ok) {
    return { ok: false, status: response.status, message: text.slice(0, 400) };
  }

  let payload = null;
  try {
    payload = parseMcpBody(text);
  } catch {
    return { ok: false, status: response.status, message: "响应不是合法 JSON-RPC" };
  }

  const result = payload?.result || {};
  return {
    ok: Boolean(payload?.result),
    reachable: true,
    status: response.status,
    protocolVersion: result.protocolVersion || null,
    serverInfo: result.serverInfo || null,
    message: payload?.error ? JSON.stringify(payload.error).slice(0, 400) : "连接成功",
  };
}

// Calls Ardot's official get_editor_token MCP tool to obtain an embed iframe authToken.
export async function fetchArdotEditorToken(url, authorization) {
  const baseUrl = new URL(url).origin;
  if (!authorization) {
    return {
      ok: false,
      needsLogin: true,
      baseUrl,
      message: "本机未找到 Ardot 授权凭证，请先在插件页同步 WorkBuddy 凭证或登录 Ardot。",
    };
  }

  const { response, text } = await postMcpRpc(url, authorization, "tools/call", {
    name: "get_editor_token",
    arguments: {},
  });

  if (response.status === 401 || response.status === 403) {
    return {
      ok: false,
      needsLogin: true,
      status: response.status,
      baseUrl,
      message: "Ardot 授权已过期，请在插件页点击「强制刷新 WorkBuddy 凭证」或重新登录。",
    };
  }
  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      baseUrl,
      message: `获取编辑器免登令牌失败 (HTTP ${response.status})`,
    };
  }

  let payload = null;
  try {
    payload = parseMcpBody(text);
  } catch {
    return { ok: false, baseUrl, message: "get_editor_token 响应格式无效" };
  }

  const result = payload?.result;
  const token = result?.structuredContent?.token;
  if (!result || result.isError || typeof token !== "string" || !token.trim()) {
    return {
      ok: false,
      needsLogin: true,
      baseUrl,
      message: "未能从 Ardot 获取编辑器令牌，请刷新 WorkBuddy 凭证后重试。",
    };
  }

  return {
    ok: true,
    token: token.trim(),
    baseUrl,
    expiresAt: decodeJwtExpiry(token),
  };
}

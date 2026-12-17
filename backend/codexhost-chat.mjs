import { readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const SESSION_ID_RE = /^[A-Za-z0-9._:/-]{1,256}$/;

function resolveCredentialsPath() {
  const homeDir = process.env.UI_DESIGNER_ARDOT_HOME || os.homedir();
  const dataDir = process.env.CODEXHOST_DATA_DIR || path.join(homeDir, ".codexhost");
  return path.join(dataDir, "cli-credentials.json");
}

async function readLocalRuntimeAuth() {
  const envEndpoint = process.env.CODEXHOST_RUNTIME_ENDPOINT;
  const envToken = process.env.CODEXHOST_RUNTIME_TOKEN;
  if (envEndpoint && envToken) {
    return { endpoint: envEndpoint.replace(/\/+$/, ""), token: envToken };
  }
  const credPath = resolveCredentialsPath();
  let raw;
  try {
    raw = (await readFile(credPath, "utf8")).replace(/^\uFEFF/, "");
  } catch {
    return null;
  }
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed?.endpoint === "string" && typeof parsed?.token === "string" && parsed.endpoint && parsed.token) {
      return { endpoint: parsed.endpoint.replace(/\/+$/, ""), token: parsed.token };
    }
  } catch {
    return null;
  }
  return null;
}

async function postThreadSend({ endpoint, token, threadId, message, mailbox }) {
  const targetUrl = `${endpoint}/v1/thread/send`;
  const payload = {
    threadId,
    message,
    ...(mailbox ? { mailbox: true } : {}),
  };

  let response;
  try {
    response = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    return { ok: false, code: "NETWORK_ERROR", message: error?.message || "无法连接本地 CodexHost 运行时" };
  }

  const rawText = await response.text();
  let parsed = null;
  try {
    parsed = rawText.trim() ? JSON.parse(rawText) : null;
  } catch {
    parsed = null;
  }

  if (response.ok) {
    return {
      ok: true,
      delivery: parsed?.delivery || (mailbox ? "mailbox" : "started"),
      raw: parsed,
    };
  }

  const errCode = parsed?.code || parsed?.error?.code || "";
  const errMsg = parsed?.message || parsed?.error?.message || rawText.trim() || `HTTP ${response.status}`;
  const isBusy = errCode === "THREAD_BUSY" || /THREAD_BUSY/i.test(`${errCode} ${errMsg}`);
  return {
    ok: false,
    code: isBusy ? "THREAD_BUSY" : errCode || `HTTP_${response.status}`,
    message: errMsg,
  };
}

// Sends a prompt directly into an active CodexHost thread via its local HTTP runtime API (no subprocess needed).
// Uses direct send when idle so text lands verbatim; retries with mailbox=true only if THREAD_BUSY.
export async function sendThreadMessage({ sessionId, message }) {
  const sid = String(sessionId || "").trim();
  const text = String(message || "").trim();
  if (!sid || !SESSION_ID_RE.test(sid)) {
    return { ok: false, code: "NO_SESSION", message: "当前没有可发送的活动会话，请先打开或创建一个会话。" };
  }
  if (!text) {
    return { ok: false, code: "EMPTY_MESSAGE", message: "发送内容不能为空。" };
  }

  const auth = await readLocalRuntimeAuth();
  if (!auth) {
    return {
      ok: false,
      code: "NO_CREDENTIALS",
      message: "未找到本地 CodexHost 运行时凭证（~/.codexhost/cli-credentials.json），请确认 CodexHost 正在运行。",
    };
  }

  const direct = await postThreadSend({ ...auth, threadId: sid, message: text, mailbox: false });
  if (direct.ok || direct.code !== "THREAD_BUSY") {
    return direct;
  }

  const queued = await postThreadSend({ ...auth, threadId: sid, message: text, mailbox: true });
  return queued.ok ? { ...queued, queued: true } : queued;
}

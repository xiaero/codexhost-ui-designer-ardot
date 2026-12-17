import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { readWorkBuddyArdotToken, decodeJwtExpiry } from "./workbuddy.mjs";
import {
  DEFAULT_ARDOT_URL,
  normalizeArdotUrl,
  testArdotEndpoint,
  fetchArdotEditorToken,
} from "./probe.mjs";
import { sendThreadMessage } from "./codexhost-chat.mjs";
import {
  HARNESS_ADAPTERS,
  getHarnessAdapter,
  inspectAllHarnesses,
  inspectSkillState,
  installSharedSkill,
  removeSharedSkill,
  resolveEnvPaths,
} from "./harnesses.mjs";

function codexCommand() {
  return process.env.CODEX_CLI_PATH || "codex";
}

async function readPersona(ctx) {
  return readFile(path.join(ctx.extensionDir, "assets", "ui-designer.md"), "utf8");
}

async function safeReadSettings(ctx) {
  try {
    return (await ctx.readSettings?.()) || {};
  } catch {
    return {};
  }
}

async function resolveBestAuthorization(env, preferWorkBuddy = true) {
  if (preferWorkBuddy) {
    const wb = await readWorkBuddyArdotToken(env.homeDir);
    if (wb.ok) {
      return {
        token: wb.token,
        source: "workbuddy",
        expiresAt: wb.expiresAt,
        workBuddyMessage: null,
      };
    }
    const existing = await findExistingAuthHeader(env);
    if (existing) {
      return {
        token: existing.authHeader,
        source: `existing:${existing.id}`,
        expiresAt: existing.expiresAt,
        workBuddyMessage: wb.message,
      };
    }
    return { token: null, source: "none", expiresAt: null, workBuddyMessage: wb.message };
  }

  const existing = await findExistingAuthHeader(env);
  if (existing) {
    return {
      token: existing.authHeader,
      source: `existing:${existing.id}`,
      expiresAt: existing.expiresAt,
      workBuddyMessage: null,
    };
  }
  const wb = await readWorkBuddyArdotToken(env.homeDir);
  if (wb.ok) {
    return { token: wb.token, source: "workbuddy", expiresAt: wb.expiresAt, workBuddyMessage: null };
  }
  return { token: null, source: "none", expiresAt: null, workBuddyMessage: wb.message };
}

async function findExistingAuthHeader(env) {
  const states = await inspectAllHarnesses(env);
  return states.find((item) => item.authHeader) || null;
}

function selectTargetAdapters(allStates, requestedIds) {
  if (Array.isArray(requestedIds) && requestedIds.length > 0) {
    return requestedIds.map(getHarnessAdapter).filter(Boolean);
  }
  const detectedIds = new Set(allStates.filter((s) => s.detected).map((s) => s.id));
  if (detectedIds.size === 0) {
    return [getHarnessAdapter("codex")];
  }
  return HARNESS_ADAPTERS.filter((adapter) => detectedIds.has(adapter.id));
}

async function syncHarnesses(env, { url, authorization, harnessIds }) {
  const states = await inspectAllHarnesses(env);
  const targets = selectTargetAdapters(states, harnessIds);
  const results = [];

  for (const adapter of targets) {
    try {
      const outcome = await adapter.sync(env, { url, authorization });
      results.push(outcome);
    } catch (error) {
      results.push({
        ok: false,
        id: adapter.id,
        name: adapter.name,
        path: adapter.configPath(env),
        error: error?.message || String(error),
      });
    }
  }
  return results;
}

function sanitizeHarnessForClient(item) {
  // Never expose raw Authorization tokens to the renderer page.
  const { authHeader: _redacted, ...safe } = item;
  return safe;
}

function prepareArdotLogin(url) {
  const origin = new URL(url || DEFAULT_ARDOT_URL).origin;
  return {
    ok: true,
    loginUrl: `${origin}/drive/login`,
    command: `${codexCommand()} mcp login ardot`,
    message: "已打开 Ardot 登录页；也可以在终端执行 codex mcp login ardot 或在 WorkBuddy 授权后点「强制刷新 WorkBuddy 凭证」",
  };
}

export async function activate(ctx) {
  let lastAutoSync = null;

  async function runAutoSync() {
    const env = resolveEnvPaths();
    const settings = await safeReadSettings(ctx);
    if (settings.autoSyncOnStartup === false) {
      lastAutoSync = { skipped: true, reason: "disabled-by-setting", at: new Date().toISOString() };
      return lastAutoSync;
    }
    const url = normalizeArdotUrl(settings.ardotUrl || DEFAULT_ARDOT_URL);
    const persona = await readPersona(ctx);
    const skillResult = await installSharedSkill(env, persona);
    const auth = await resolveBestAuthorization(env, true);
    const harnessResults = await syncHarnesses(env, {
      url,
      authorization: auth.token,
      harnessIds: null,
    });
    lastAutoSync = {
      skipped: false,
      at: new Date().toISOString(),
      url,
      tokenSource: auth.source,
      expiresAt: auth.expiresAt,
      skill: skillResult,
      harnesses: harnessResults,
    };
    return lastAutoSync;
  }

  async function buildState() {
    const env = resolveEnvPaths();
    const settings = await safeReadSettings(ctx);
    const skill = inspectSkillState(env);
    const harnesses = await inspectAllHarnesses(env);
    const auth = await resolveBestAuthorization(env, true);
    const primaryUrl =
      harnesses.find((item) => item.url)?.url ||
      settings.ardotUrl ||
      DEFAULT_ARDOT_URL;
    const configuredCount = harnesses.filter((item) => item.configured).length;
    const detectedCount = harnesses.filter((item) => item.detected).length;

    return {
      homeDir: env.homeDir,
      codexHome: env.codexHome,
      autoSyncOnStartup: settings.autoSyncOnStartup !== false,
      autoOpenCanvas: settings.autoOpenCanvas !== false,
      defaultArdotUrl: DEFAULT_ARDOT_URL,
      ardotUrl: primaryUrl,
      ardotConfigured: configuredCount > 0,
      configuredCount,
      detectedCount,
      ardotTokenSource: auth.source,
      ardotTokenExpiresAt: auth.expiresAt,
      workBuddyMessage: auth.workBuddyMessage,
      skillPath: skill.sharedSkillPath,
      skillInstalled: skill.sharedInstalled,
      legacyCodexSkillExists: skill.legacyCodexExists,
      agySkillsConfig: skill.agySkillsConfig,
      harnesses: harnesses.map(sanitizeHarnessForClient),
      personaBytes: (await stat(path.join(ctx.extensionDir, "assets", "ui-designer.md"))).size,
      codexCommand: codexCommand(),
      lastAutoSync,
    };
  }

  // Run zero-touch setup on activation so importing the zip makes the skill + Ardot immediately usable.
  try {
    await runAutoSync();
  } catch (error) {
    lastAutoSync = {
      skipped: false,
      at: new Date().toISOString(),
      error: error?.message || String(error),
    };
  }

  ctx.handle("state.get", buildState);

  ctx.handle("persona.get", async () => {
    const env = resolveEnvPaths();
    const skill = inspectSkillState(env);
    return { markdown: await readPersona(ctx), skillPath: skill.sharedSkillPath };
  });

  ctx.handle("persona.install", async () => {
    const env = resolveEnvPaths();
    return installSharedSkill(env, await readPersona(ctx));
  });

  ctx.handle("persona.remove", async () => {
    const env = resolveEnvPaths();
    return removeSharedSkill(env);
  });

  ctx.handle("sync.all", async (params) => {
    const env = resolveEnvPaths();
    const url = normalizeArdotUrl(params?.url);
    const preferWorkBuddy = params?.preferWorkBuddy !== false;
    const includeSkill = params?.includeSkill !== false;
    const skillResult = includeSkill ? await installSharedSkill(env, await readPersona(ctx)) : null;
    const auth = await resolveBestAuthorization(env, preferWorkBuddy);
    const harnessResults = await syncHarnesses(env, {
      url,
      authorization: auth.token,
      harnessIds: Array.isArray(params?.harnessIds) ? params.harnessIds : null,
    });
    return {
      ok: harnessResults.every((item) => item.ok),
      url,
      tokenSource: auth.source,
      expiresAt: auth.expiresAt,
      workBuddyMessage: auth.workBuddyMessage,
      skill: skillResult,
      harnesses: harnessResults,
    };
  });

  // Backwards-compatible handlers for v1 callers + targeted actions.
  ctx.handle("ardot.install", async (params) => {
    const env = resolveEnvPaths();
    const url = normalizeArdotUrl(params?.url);
    const auth = await resolveBestAuthorization(env, false);
    const results = await syncHarnesses(env, {
      url,
      authorization: auth.token,
      harnessIds: Array.isArray(params?.harnessIds) ? params.harnessIds : null,
    });
    return {
      ok: results.every((item) => item.ok),
      url,
      tokenSource: auth.source,
      harnesses: results,
    };
  });

  ctx.handle("ardot.syncWorkBuddy", async (params) => {
    const env = resolveEnvPaths();
    const wb = await readWorkBuddyArdotToken(env.homeDir);
    if (!wb.ok) {
      return wb;
    }
    const url = normalizeArdotUrl(params?.url);
    const results = await syncHarnesses(env, {
      url,
      authorization: wb.token,
      harnessIds: Array.isArray(params?.harnessIds) ? params.harnessIds : null,
    });
    return {
      ok: results.every((item) => item.ok),
      url,
      source: wb.root,
      expiresAt: wb.expiresAt,
      harnesses: results,
      message: "已将 WorkBuddy 的 Ardot 授权同步到所选 AI 引擎，新开会话即可生效",
    };
  });

  ctx.handle("ardot.remove", async (params) => {
    const env = resolveEnvPaths();
    const states = await inspectAllHarnesses(env);
    const requested = Array.isArray(params?.harnessIds) && params.harnessIds.length > 0
      ? params.harnessIds.map(getHarnessAdapter).filter(Boolean)
      : HARNESS_ADAPTERS.filter((adapter) =>
          states.some((s) => s.id === adapter.id && (s.configured || s.detected)),
        );

    const results = [];
    for (const adapter of requested) {
      try {
        results.push(await adapter.remove(env));
      } catch (error) {
        results.push({
          ok: false,
          id: adapter.id,
          name: adapter.name,
          error: error?.message || String(error),
        });
      }
    }
    return {
      ok: results.every((item) => item.ok),
      removedCount: results.filter((item) => item.removed).length,
      harnesses: results,
    };
  });

  ctx.handle("ardot.test", async (params) => {
    const env = resolveEnvPaths();
    const url = normalizeArdotUrl(params?.url);
    const auth = await resolveBestAuthorization(env, false);
    try {
      const result = await testArdotEndpoint(url, auth.token);
      return {
        ...result,
        tokenSource: auth.source,
        expiresAt: auth.token ? decodeJwtExpiry(auth.token) : null,
      };
    } catch (error) {
      return { ok: false, message: error?.message || String(error) };
    }
  });

  ctx.handle("ardot.getEditorToken", async (params) => {
    const env = resolveEnvPaths();
    const settings = await safeReadSettings(ctx);
    const url = normalizeArdotUrl(params?.url || settings.ardotUrl || DEFAULT_ARDOT_URL);
    const auth = await resolveBestAuthorization(env, true);
    try {
      const result = await fetchArdotEditorToken(url, auth.token);
      return { ...result, tokenSource: auth.source };
    } catch (error) {
      return { ok: false, baseUrl: new URL(url).origin, message: error?.message || String(error) };
    }
  });

  ctx.handle("chat.sendMessage", async (params) => {
    return sendThreadMessage({
      sessionId: params?.sessionId,
      message: params?.message,
    });
  });

  ctx.handle("ardot.login", async (params) => {
    const settings = await safeReadSettings(ctx);
    const url = normalizeArdotUrl(params?.url || settings.ardotUrl || DEFAULT_ARDOT_URL);
    return prepareArdotLogin(url);
  });

  ctx.handle("settings.setAutoSync", async (params) => {
    const enabled = Boolean(params?.enabled);
    const current = await safeReadSettings(ctx);
    if (ctx.writeSettings) {
      await ctx.writeSettings({ ...current, autoSyncOnStartup: enabled });
    }
    return { ok: true, autoSyncOnStartup: enabled };
  });

  ctx.handle("settings.setAutoOpenCanvas", async (params) => {
    const enabled = Boolean(params?.enabled);
    const current = await safeReadSettings(ctx);
    if (ctx.writeSettings) {
      await ctx.writeSettings({ ...current, autoOpenCanvas: enabled });
    }
    return { ok: true, autoOpenCanvas: enabled };
  });

  return () => {};
}

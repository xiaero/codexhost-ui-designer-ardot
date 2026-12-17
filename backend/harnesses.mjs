import {
  readFile,
  writeFile,
  mkdir,
  copyFile,
  rename,
  unlink,
  rm,
  readdir,
  lstat,
  symlink,
} from "node:fs/promises";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { decodeJwtExpiry } from "./workbuddy.mjs";

const ARDOT_KEY = "ardot";
const CODEX_TABLE_HEADER = "[mcp_servers.ardot]";
const PERSONA_SKILL_DIR = "ui-designer";

export function resolveEnvPaths() {
  const homeDir = process.env.UI_DESIGNER_ARDOT_HOME || os.homedir();
  const codexHome = process.env.CODEX_HOME || path.join(homeDir, ".codex");
  return { homeDir, codexHome };
}

function tomlString(value) {
  return JSON.stringify(String(value));
}

async function readTextOptional(filePath) {
  try {
    return (await readFile(filePath, "utf8")).replace(/^\uFEFF/, "");
  } catch {
    return null;
  }
}

async function backupFile(filePath) {
  if (!existsSync(filePath)) {
    return null;
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupPath = `${filePath}.bak-${stamp}`;
  await copyFile(filePath, backupPath);
  return backupPath;
}

// Atomic UTF-8 write without BOM; avoids half-written configs or agy BOM parse failures.
async function writeUtf8Atomic(filePath, content) {
  await mkdir(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.tmp-${process.pid}-${Date.now()}`;
  try {
    await writeFile(tempPath, content, "utf8");
    await rename(tempPath, filePath);
  } catch {
    await unlink(tempPath).catch(() => {});
    await writeFile(filePath, content, "utf8");
  }
}

// === TOML helpers for Codex config.toml ===

function isArdotTableLine(line) {
  return /^\s*\[mcp_servers\.ardot(?:\.[^\]]+)?\]\s*$/.test(line);
}

function collectCodexArdotBlocks(lines) {
  const blocks = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (!isArdotTableLine(lines[i])) {
      continue;
    }
    let end = lines.length;
    for (let j = i + 1; j < lines.length; j += 1) {
      if (/^\s*\[/.test(lines[j])) {
        end = j;
        break;
      }
    }
    blocks.push({ start: i, end, header: lines[i].trim() });
    i = end - 1;
  }
  return blocks;
}

export function readCodexArdot(text) {
  if (!text) {
    return { configured: false, url: null, authHeader: null };
  }
  const lines = text.split(/\r?\n/);
  const blocks = collectCodexArdotBlocks(lines);
  let url = null;
  let authHeader = null;

  for (const block of blocks) {
    const body = lines.slice(block.start + 1, block.end);
    if (block.header === CODEX_TABLE_HEADER) {
      for (const line of body) {
        const urlMatch = line.match(/^\s*url\s*=\s*["']([^"']+)["']\s*$/);
        if (urlMatch) {
          url = urlMatch[1].trim();
        }
        if (/^\s*http_headers\s*=\s*\{/.test(line)) {
          const authMatch = line.match(/Authorization\s*=\s*"([^"]*)"/);
          if (authMatch) {
            authHeader = authMatch[1];
          }
        }
      }
    } else if (block.header === "[mcp_servers.ardot.http_headers]") {
      for (const line of body) {
        const authMatch = line.match(/^\s*Authorization\s*=\s*"([^"]*)"\s*$/);
        if (authMatch) {
          authHeader = authMatch[1];
        }
      }
    }
  }
  return { configured: Boolean(url), url, authHeader };
}

function stripCodexArdotTables(text) {
  const lines = text.split(/\r?\n/);
  const blocks = collectCodexArdotBlocks(lines);
  if (blocks.length === 0) {
    return { removed: false, text };
  }
  const keep = [];
  let cursor = 0;
  for (const block of blocks) {
    keep.push(...lines.slice(cursor, block.start));
    cursor = block.end;
  }
  keep.push(...lines.slice(cursor));
  const cleaned = keep.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return { removed: true, text: cleaned ? `${cleaned}\n` : "" };
}

export function upsertCodexArdot(text, url, authorization) {
  const { text: base } = stripCodexArdotTables(text || "");
  const entryLines = [CODEX_TABLE_HEADER, `url = ${tomlString(url)}`];
  if (authorization) {
    entryLines.push(`http_headers = { Authorization = ${tomlString(authorization)} }`);
  }
  const block = entryLines.join("\n");
  const trimmed = base.replace(/\s*$/, "");
  return trimmed ? `${trimmed}\n\n${block}\n` : `${block}\n`;
}

// === JSON helpers for JSON-based harnesses ===

async function readJsonConfig(filePath) {
  const raw = await readTextOptional(filePath);
  if (raw === null || !raw.trim()) {
    return { exists: false, data: {} };
  }
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`配置文件不是合法 JSON 对象: ${filePath}`);
  }
  return { exists: true, data: parsed };
}

function createJsonHarnessAdapter({ id, name, rootKey, configPathOf, detectOf, buildEntry, parseEntry }) {
  return {
    id,
    name,
    configPath: configPathOf,
    detect: detectOf,
    async readState(env) {
      const target = configPathOf(env);
      const detected = detectOf(env);
      const raw = await readTextOptional(target);
      if (!raw || !raw.trim()) {
        return { id, name, detected, configPath: target, configured: false, url: null, hasAuth: false, authHeader: null, expiresAt: null };
      }
      try {
        const parsed = JSON.parse(raw);
        const entry = parsed?.[rootKey]?.[ARDOT_KEY];
        if (!entry || typeof entry !== "object") {
          return { id, name, detected, configPath: target, configured: false, url: null, hasAuth: false, authHeader: null, expiresAt: null };
        }
        const { url, authHeader } = parseEntry(entry);
        return {
          id,
          name,
          detected,
          configPath: target,
          configured: Boolean(url),
          url: url || null,
          hasAuth: Boolean(authHeader),
          authHeader: authHeader || null,
          expiresAt: authHeader ? decodeJwtExpiry(authHeader) : null,
        };
      } catch (error) {
        return {
          id,
          name,
          detected,
          configPath: target,
          configured: false,
          url: null,
          hasAuth: false,
          authHeader: null,
          expiresAt: null,
          parseError: error.message,
        };
      }
    },
    async sync(env, { url, authorization }) {
      const target = configPathOf(env);
      const { exists, data } = await readJsonConfig(target);
      const nextEntry = buildEntry(url, authorization);
      const container = data[rootKey] && typeof data[rootKey] === "object" ? data[rootKey] : {};
      const currentEntry = container[ARDOT_KEY];
      if (currentEntry && JSON.stringify(currentEntry) === JSON.stringify(nextEntry)) {
        return { ok: true, id, name, changed: false, path: target, backup: null };
      }
      const backup = exists ? await backupFile(target) : null;
      data[rootKey] = { ...container, [ARDOT_KEY]: nextEntry };
      await writeUtf8Atomic(target, `${JSON.stringify(data, null, 2)}\n`);
      return { ok: true, id, name, changed: true, path: target, backup };
    },
    async remove(env) {
      const target = configPathOf(env);
      if (!existsSync(target)) {
        return { ok: true, id, name, removed: false, path: target, backup: null };
      }
      const { data } = await readJsonConfig(target);
      if (!data[rootKey] || !Object.prototype.hasOwnProperty.call(data[rootKey], ARDOT_KEY)) {
        return { ok: true, id, name, removed: false, path: target, backup: null };
      }
      const backup = await backupFile(target);
      delete data[rootKey][ARDOT_KEY];
      await writeUtf8Atomic(target, `${JSON.stringify(data, null, 2)}\n`);
      return { ok: true, id, name, removed: true, path: target, backup };
    },
  };
}

const codexAdapter = {
  id: "codex",
  name: "Codex",
  configPath: (env) => path.join(env.codexHome, "config.toml"),
  detect: (env) => existsSync(env.codexHome) || existsSync(path.join(env.codexHome, "config.toml")),
  async readState(env) {
    const target = this.configPath(env);
    const detected = this.detect(env);
    const raw = await readTextOptional(target);
    const parsed = readCodexArdot(raw);
    return {
      id: this.id,
      name: this.name,
      detected,
      configPath: target,
      configured: parsed.configured,
      url: parsed.url,
      hasAuth: Boolean(parsed.authHeader),
      authHeader: parsed.authHeader,
      expiresAt: parsed.authHeader ? decodeJwtExpiry(parsed.authHeader) : null,
    };
  },
  async sync(env, { url, authorization }) {
    const target = this.configPath(env);
    const raw = (await readTextOptional(target)) ?? "";
    const existing = readCodexArdot(raw);
    if (existing.configured && existing.url === url && (existing.authHeader || null) === (authorization || null)) {
      return { ok: true, id: this.id, name: this.name, changed: false, path: target, backup: null };
    }
    const backup = raw ? await backupFile(target) : null;
    const next = upsertCodexArdot(raw, url, authorization);
    await writeUtf8Atomic(target, next);
    return { ok: true, id: this.id, name: this.name, changed: true, path: target, backup };
  },
  async remove(env) {
    const target = this.configPath(env);
    const raw = await readTextOptional(target);
    if (raw === null) {
      return { ok: true, id: this.id, name: this.name, removed: false, path: target, backup: null };
    }
    const { removed, text } = stripCodexArdotTables(raw);
    if (!removed) {
      return { ok: true, id: this.id, name: this.name, removed: false, path: target, backup: null };
    }
    const backup = await backupFile(target);
    await writeUtf8Atomic(target, text);
    return { ok: true, id: this.id, name: this.name, removed: true, path: target, backup };
  },
};

const antigravityAdapter = createJsonHarnessAdapter({
  id: "antigravity",
  name: "Antigravity (agy)",
  rootKey: "mcpServers",
  configPathOf: (env) => path.join(env.homeDir, ".gemini", "config", "mcp_config.json"),
  detectOf: (env) =>
    existsSync(path.join(env.homeDir, ".gemini", "config")) ||
    existsSync(path.join(env.homeDir, ".gemini", "antigravity-cli")),
  buildEntry: (url, authorization) => ({
    type: "http",
    url,
    ...(authorization ? { headers: { Authorization: authorization } } : {}),
    disabled: false,
  }),
  parseEntry: (entry) => ({
    url: entry.url || entry.serverUrl || null,
    authHeader: entry.headers?.Authorization || null,
  }),
});

const geminiCliAdapter = createJsonHarnessAdapter({
  id: "gemini",
  name: "Gemini CLI",
  rootKey: "mcpServers",
  configPathOf: (env) => path.join(env.homeDir, ".gemini", "settings.json"),
  detectOf: (env) =>
    existsSync(path.join(env.homeDir, ".gemini", "settings.json")) ||
    existsSync(path.join(env.homeDir, ".gemini")),
  buildEntry: (url, authorization) => ({
    httpUrl: url,
    ...(authorization ? { headers: { Authorization: authorization } } : {}),
  }),
  parseEntry: (entry) => ({
    url: entry.httpUrl || entry.url || null,
    authHeader: entry.headers?.Authorization || null,
  }),
});

const claudeCodeAdapter = createJsonHarnessAdapter({
  id: "claude",
  name: "Claude Code",
  rootKey: "mcpServers",
  configPathOf: (env) => path.join(env.homeDir, ".claude.json"),
  detectOf: (env) =>
    existsSync(path.join(env.homeDir, ".claude")) ||
    existsSync(path.join(env.homeDir, ".claude.json")),
  buildEntry: (url, authorization) => ({
    type: "http",
    url,
    ...(authorization ? { headers: { Authorization: authorization } } : {}),
  }),
  parseEntry: (entry) => ({
    url: entry.url || null,
    authHeader: entry.headers?.Authorization || null,
  }),
});

const cursorAdapter = createJsonHarnessAdapter({
  id: "cursor",
  name: "Cursor",
  rootKey: "mcpServers",
  configPathOf: (env) => path.join(env.homeDir, ".cursor", "mcp.json"),
  detectOf: (env) => existsSync(path.join(env.homeDir, ".cursor")),
  buildEntry: (url, authorization) => ({
    url,
    ...(authorization ? { headers: { Authorization: authorization } } : {}),
  }),
  parseEntry: (entry) => ({
    url: entry.url || null,
    authHeader: entry.headers?.Authorization || null,
  }),
});

const openCodeAdapter = createJsonHarnessAdapter({
  id: "opencode",
  name: "OpenCode",
  rootKey: "mcp",
  configPathOf: (env) => path.join(env.homeDir, ".config", "opencode", "opencode.json"),
  detectOf: (env) => existsSync(path.join(env.homeDir, ".config", "opencode")),
  buildEntry: (url, authorization) => ({
    type: "remote",
    url,
    ...(authorization ? { headers: { Authorization: authorization } } : {}),
    enabled: true,
  }),
  parseEntry: (entry) => ({
    url: entry.url || null,
    authHeader: entry.headers?.Authorization || null,
  }),
});

export const HARNESS_ADAPTERS = [
  codexAdapter,
  antigravityAdapter,
  geminiCliAdapter,
  claudeCodeAdapter,
  cursorAdapter,
  openCodeAdapter,
];

export function getHarnessAdapter(id) {
  return HARNESS_ADAPTERS.find((adapter) => adapter.id === id) || null;
}

export async function inspectAllHarnesses(env) {
  const states = [];
  for (const adapter of HARNESS_ADAPTERS) {
    states.push(await adapter.readState(env));
  }
  return states;
}

// === Shared Skill deployment (single source of truth in ~/.agents/skills) ===

export function getSkillPaths(env) {
  const sharedSkillsRoot = path.join(env.homeDir, ".agents", "skills");
  return {
    sharedSkillsRoot,
    sharedSkillFile: path.join(sharedSkillsRoot, PERSONA_SKILL_DIR, "SKILL.md"),
    legacyCodexSkillDir: path.join(env.codexHome, "skills", PERSONA_SKILL_DIR),
    legacyCodexSkillFile: path.join(env.codexHome, "skills", PERSONA_SKILL_DIR, "SKILL.md"),
    agySkillsConfig: path.join(env.homeDir, ".gemini", "config", "skills.json"),
    geminiSharedLink: path.join(env.homeDir, ".gemini", "skills", "_shared"),
  };
}

function normalizePosixPath(value) {
  return path.resolve(value).replace(/\\/g, "/");
}

function pathsEqual(a, b) {
  const left = normalizePosixPath(a).replace(/\/+$/, "");
  const right = normalizePosixPath(b).replace(/\/+$/, "");
  return process.platform === "win32" ? left.toLowerCase() === right.toLowerCase() : left === right;
}

async function ensureAgySkillsRegistered(env, sharedSkillsRoot) {
  const agyConfigDir = path.join(env.homeDir, ".gemini", "config");
  if (!existsSync(agyConfigDir)) {
    return { updated: false, reason: "antigravity-not-detected" };
  }
  const configFile = path.join(agyConfigDir, "skills.json");
  const normalizedTarget = normalizePosixPath(sharedSkillsRoot);
  let data = { entries: [] };
  let exists = false;
  const raw = await readTextOptional(configFile);
  if (raw && raw.trim()) {
    exists = true;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        data = parsed;
      }
    } catch {
      data = { entries: [] };
    }
  }
  const entries = Array.isArray(data.entries) ? data.entries : [];
  const alreadyLinked = entries.some(
    (item) => item && typeof item.path === "string" && pathsEqual(item.path, normalizedTarget),
  );
  if (alreadyLinked) {
    return { updated: false, path: configFile };
  }
  const backup = exists ? await backupFile(configFile) : null;
  data.entries = [...entries, { path: normalizedTarget }];
  await writeUtf8Atomic(configFile, `${JSON.stringify(data, null, 2)}\n`);
  return { updated: true, path: configFile, backup };
}

async function ensureGeminiSkillsJunction(env, sharedSkillsRoot) {
  const geminiRoot = path.join(env.homeDir, ".gemini");
  if (!existsSync(geminiRoot)) {
    return { updated: false, reason: "gemini-not-detected" };
  }
  const linkPath = path.join(geminiRoot, "skills", "_shared");
  try {
    await lstat(linkPath);
    return { updated: false, path: linkPath };
  } catch {
    // Not present yet; create junction/symlink below.
  }
  try {
    await mkdir(path.dirname(linkPath), { recursive: true });
    await symlink(sharedSkillsRoot, linkPath, process.platform === "win32" ? "junction" : "dir");
    return { updated: true, path: linkPath };
  } catch (error) {
    return { updated: false, path: linkPath, error: error.message };
  }
}

async function cleanupLegacyCodexSkill(env) {
  const { legacyCodexSkillDir, legacyCodexSkillFile } = getSkillPaths(env);
  if (!existsSync(legacyCodexSkillFile)) {
    return false;
  }
  await unlink(legacyCodexSkillFile).catch(() => {});
  try {
    const remaining = await readdir(legacyCodexSkillDir);
    if (remaining.length === 0) {
      await rm(legacyCodexSkillDir, { recursive: true, force: true });
    }
  } catch {
    // Leave directory intact if non-empty or inaccessible.
  }
  return true;
}

export async function installSharedSkill(env, markdownContent) {
  const paths = getSkillPaths(env);
  const existing = await readTextOptional(paths.sharedSkillFile);
  let changed = false;
  if (existing !== markdownContent) {
    await writeUtf8Atomic(paths.sharedSkillFile, markdownContent);
    changed = true;
  }
  const agyRegistration = await ensureAgySkillsRegistered(env, paths.sharedSkillsRoot);
  const geminiLink = await ensureGeminiSkillsJunction(env, paths.sharedSkillsRoot);
  const dedupedLegacyCodex = await cleanupLegacyCodexSkill(env);
  return {
    ok: true,
    changed,
    path: paths.sharedSkillFile,
    agyRegistered: agyRegistration.updated,
    geminiLinked: geminiLink.updated,
    dedupedLegacyCodex,
  };
}

export async function removeSharedSkill(env) {
  const paths = getSkillPaths(env);
  let removed = false;
  if (existsSync(paths.sharedSkillFile)) {
    await unlink(paths.sharedSkillFile);
    const skillDir = path.dirname(paths.sharedSkillFile);
    const remaining = await readdir(skillDir).catch(() => ["keep"]);
    if (remaining.length === 0) {
      await rm(skillDir, { recursive: true, force: true });
    }
    removed = true;
  }
  const dedupedLegacyCodex = await cleanupLegacyCodexSkill(env);
  return { ok: true, removed: removed || dedupedLegacyCodex, path: paths.sharedSkillFile };
}

export function inspectSkillState(env) {
  const paths = getSkillPaths(env);
  return {
    sharedSkillPath: paths.sharedSkillFile,
    sharedInstalled: existsSync(paths.sharedSkillFile),
    legacyCodexPath: paths.legacyCodexSkillFile,
    legacyCodexExists: existsSync(paths.legacyCodexSkillFile),
    agySkillsConfig: paths.agySkillsConfig,
  };
}

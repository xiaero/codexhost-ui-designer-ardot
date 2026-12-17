const COPY = {
  "zh-CN": {
    title: "UI 设计师 · Ardot（全 AI 同步）",
    subtitle: "一次部署共享技能与 Ardot 画布 MCP，让 CodexHost 聚合的全部 AI 引擎直接可用。",
    tabs: ["全 AI 同步与 Ardot", "专家人设与共享 Skill", "使用说明"],
    badgeSkill: "共享技能",
    badgeSynced: "已同步 AI",
    badgeAuth: "凭证",
    installed: "已部署",
    notInstalled: "未部署",
    authWorkBuddy: "WorkBuddy 凭证",
    authExisting: "已有配置凭证",
    authNone: "未授权",
    autoSyncLabel: "插件启用时自动同步全部已检测 AI",
    autoOpenLabel: "检测到新 Ardot 链接时自动在右侧边栏免登打开画布",
    autoSyncSummaryPrefix: "启动自动同步：",
    syncCardTitle: "多 AI 引擎 Ardot 连接与技能同步",
    syncCardHint: "默认勾选本机已检测到的 AI 引擎；点击一键同步会同时更新共享 Skill 与各家原生 MCP 配置（修改前自动留时间戳备份，不改动其他 MCP）。",
    syncAllBtn: "一键同步所选 AI",
    syncWorkBuddyBtn: "强制刷新 WorkBuddy 凭证",
    testBtn: "测试 Ardot 连通",
    loginBtn: "登录 Ardot",
    removeSelectedBtn: "移除所选 Ardot",
    rowSync: "同步",
    rowRemove: "移除",
    detected: "已检测到",
    notDetected: "未安装",
    statusReady: "已同步含凭证",
    statusUrlOnly: "已写地址（无凭证）",
    statusNone: "未配置",
    tokenTitle: "授权与生效说明",
    expires: "到期",
    newThreadHint: "技能部署后可在对话框输入 / 直接选用 ui-designer；新增或刷新 Ardot MCP 需新开一次会话生效。",
    loginTitle: "WorkBuddy 未授权或凭证过期时",
    loginHint: "点击「登录 Ardot」打开浏览器，用 WorkBuddy 账号完成授权后，再点「一键同步所选 AI」分发到所有引擎。",
    personaTitle: "UI 设计师专家人设（全局共享 Skill）",
    personaHint: "安装后写入 ~/.agents/skills/ui-designer/SKILL.md，Codex / Antigravity / Claude Code / Gemini CLI / pi 自动共用，并自动清理旧版 Codex 重复副本。",
    copy: "复制提示词",
    installSkill: "部署共享 Skill",
    reinstallSkill: "更新共享 Skill",
    removeSkill: "卸载 Skill",
    refresh: "重新读取",
    paths: "核心路径",
    skillPath: "共享技能文件",
    agySkillsConfig: "Antigravity 索引",
    docsTitle: "即装即用说明",
    docs: [
      "1. 在 CodexHost「插件中心 → 导入插件」导入本插件 .zip 后，会自动启用并执行首次同步。",
      "2. 在任意会话输入 / 即可在 Skills 菜单看到 ui-designer（全局 · Agents），所有聚合 AI 共用同一份技能。",
      "3. 若本机 WorkBuddy 已登录 Ardot，插件会自动解密复用凭证并同步至已检测的 Codex、Antigravity、Gemini CLI、Claude Code 等引擎。",
      "4. 已打开的旧会话不会热加载新 MCP，新开一个会话即可直接调用 Ardot 画布工具。",
      "5. 每次修改原生配置文件前都会生成 .bak-<时间戳> 备份，只增删 ardot 这一项，不影响你原有的其他 MCP。",
    ],
    selectAtLeastOne: "请至少勾选一个 AI 引擎",
    copied: "已复制到剪贴板",
    copyFailed: "复制失败，请手动全选复制",
    working: "处理中…",
    done: "完成",
    failed: "失败",
  },
  en: {
    title: "UI Designer + Ardot (All AI)",
    subtitle: "Deploy the shared UI Designer skill and sync Ardot canvas MCP across every AI harness in CodexHost.",
    tabs: ["Multi-AI Sync & Ardot", "Persona & Shared Skill", "Usage"],
    badgeSkill: "Shared Skill",
    badgeSynced: "Synced AIs",
    badgeAuth: "Auth",
    installed: "Ready",
    notInstalled: "Not deployed",
    authWorkBuddy: "WorkBuddy token",
    authExisting: "Existing config token",
    authNone: "None",
    autoSyncLabel: "Auto-sync detected AI harnesses on startup",
    autoOpenLabel: "Auto-open new Ardot links in right sidebar (auto-login)",
    autoSyncSummaryPrefix: "Startup auto-sync: ",
    syncCardTitle: "Multi-AI Ardot MCP & Skill Sync",
    syncCardHint: "Detected harnesses are pre-selected. Sync writes the shared skill and incrementally updates only the ardot MCP entry per harness with timestamped backups.",
    syncAllBtn: "Sync selected AIs",
    syncWorkBuddyBtn: "Refresh WorkBuddy token",
    testBtn: "Test Ardot",
    loginBtn: "Log in to Ardot",
    removeSelectedBtn: "Remove selected",
    rowSync: "Sync",
    rowRemove: "Remove",
    detected: "Detected",
    notDetected: "Not installed",
    statusReady: "Synced with auth",
    statusUrlOnly: "URL only (no auth)",
    statusNone: "Not configured",
    tokenTitle: "Authorization & activation",
    expires: "expires",
    newThreadHint: "The shared skill appears directly under / in the composer. Open a new thread for newly synced MCP servers to take effect.",
    loginTitle: "If WorkBuddy is not signed in or token expired",
    loginHint: "Click Log in to Ardot to authorize with your WorkBuddy account, then click Sync selected AIs to distribute it across all harnesses.",
    personaTitle: "UI Designer Expert Persona (Shared Skill)",
    personaHint: "Writes ~/.agents/skills/ui-designer/SKILL.md so Codex, Antigravity, Claude Code, Gemini CLI, and pi share one copy, while deduplicating legacy Codex copies.",
    copy: "Copy prompt",
    installSkill: "Deploy shared skill",
    reinstallSkill: "Update shared skill",
    removeSkill: "Remove skill",
    refresh: "Reload",
    paths: "Key paths",
    skillPath: "Shared skill",
    agySkillsConfig: "Antigravity index",
    docsTitle: "How it works",
    docs: [
      "1. Import the .zip in CodexHost Plugins; activation automatically deploys the shared skill and syncs detected harnesses.",
      "2. Type / in any thread to pick ui-designer (Global · Agents) across every aggregated AI.",
      "3. If WorkBuddy has an active Ardot credential on this machine, it is automatically reused across Codex, Antigravity, Gemini CLI, Claude Code, and more.",
      "4. Start a new thread so updated MCP server entries are loaded by the target harness.",
      "5. Every config edit creates a timestamped .bak backup first and only touches the ardot entry.",
    ],
    selectAtLeastOne: "Select at least one AI harness",
    copied: "Copied to clipboard",
    copyFailed: "Copy failed, select and copy manually",
    working: "Working…",
    done: "Done",
    failed: "Failed",
  },
};

function dict(api) {
  return COPY[api.locale === "en" ? "en" : "zh-CN"];
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = value;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

function summarizeSyncResult(result, t) {
  const rows = result?.harnesses || [];
  const okCount = rows.filter((r) => r.ok).length;
  const changedCount = rows.filter((r) => r.ok && r.changed).length;
  const failRows = rows.filter((r) => !r.ok);
  if (failRows.length > 0) {
    const detail = failRows.map((r) => `${r.name}: ${r.error}`).join("; ");
    return { kind: "error", text: `${t.failed} (${okCount}/${rows.length}) · ${detail}` };
  }
  const expiry = result?.expiresAt ? ` · ${t.expires} ${result.expiresAt}` : "";
  return {
    kind: "ok",
    text: `${t.done}: ${okCount}/${rows.length} AI (${changedCount} updated)${expiry}`,
  };
}

export async function mount(root, api) {
  let t = dict(api);
  let persona = "";
  let state = null;
  let activeTab = 0;
  let selectedIds = new Set();
  let initializedSelection = false;

  root.replaceChildren();
  const shell = el("div", "ua-shell");
  const header = el("header", "ua-header");
  const titleWrap = el("div", "ua-title-wrap");
  const titleEl = el("h1", "ua-title", t.title);
  const subtitleEl = el("p", "ua-subtitle", t.subtitle);
  titleWrap.append(titleEl, subtitleEl);
  const badges = el("div", "ua-badges");
  header.append(titleWrap, badges);

  const tabs = el("nav", "ua-tabs");
  const tabButtons = t.tabs.map((label, index) => {
    const button = el("button", "ua-tab", label);
    button.type = "button";
    button.addEventListener("click", () => {
      activeTab = index;
      renderTabs();
    });
    tabs.append(button);
    return button;
  });

  const panel = el("section", "ua-panel");
  const toast = el("p", "ua-toast");
  shell.append(header, tabs, panel, toast);
  root.append(shell);

  function say(message, kind) {
    toast.textContent = message;
    toast.dataset.kind = kind || "info";
  }

  function syncDefaultSelection() {
    if (initializedSelection || !state?.harnesses) return;
    initializedSelection = true;
    selectedIds = new Set(
      state.harnesses.filter((h) => h.detected || h.configured).map((h) => h.id),
    );
    if (selectedIds.size === 0) selectedIds.add("codex");
  }

  async function refreshState() {
    state = await api.backend.invoke("state.get");
    syncDefaultSelection();
    renderBadges();
    renderTabs();
  }

  function formatAuthLabel() {
    const src = state?.ardotTokenSource || "none";
    if (src === "workbuddy") return t.authWorkBuddy;
    if (src.startsWith("existing:")) return t.authExisting;
    return t.authNone;
  }

  function renderBadges() {
    badges.replaceChildren();
    const skillPill = el(
      "span",
      "ua-pill",
      `${t.badgeSkill}: ${state?.skillInstalled ? t.installed : t.notInstalled}`,
    );
    skillPill.dataset.kind = state?.skillInstalled ? "ok" : "warn";

    const syncPill = el(
      "span",
      "ua-pill",
      `${t.badgeSynced}: ${state?.configuredCount || 0}/${state?.detectedCount || 0}`,
    );
    syncPill.dataset.kind = (state?.configuredCount || 0) > 0 ? "ok" : "muted";

    const authPill = el("span", "ua-pill", `${t.badgeAuth}: ${formatAuthLabel()}`);
    authPill.dataset.kind = state?.ardotTokenSource && state.ardotTokenSource !== "none" ? "ok" : "warn";

    badges.append(skillPill, syncPill, authPill);
  }

  function renderTabs() {
    tabButtons.forEach((button, index) => {
      button.dataset.active = String(index === activeTab);
    });
    panel.replaceChildren();
    if (activeTab === 0) {
      panel.append(renderSyncTab());
    } else if (activeTab === 1) {
      panel.append(renderPersonaTab());
    } else {
      panel.append(renderDocsTab());
    }
  }

  function renderSyncTab() {
    const container = el("div", "ua-stack");
    const card = el("div", "ua-card");

    const head = el("div", "ua-card-head");
    head.append(el("h2", "ua-card-title", t.syncCardTitle));

    const autoToggle = el("label", "ua-toggle");
    const autoCheckbox = document.createElement("input");
    autoCheckbox.type = "checkbox";
    autoCheckbox.checked = state?.autoSyncOnStartup !== false;
    autoCheckbox.addEventListener("change", async () => {
      try {
        await api.backend.invoke("settings.setAutoSync", { enabled: autoCheckbox.checked });
        state.autoSyncOnStartup = autoCheckbox.checked;
        say(t.done, "ok");
      } catch (error) {
        say(`${t.failed}: ${error?.message || error}`, "error");
      }
    });
    autoToggle.append(autoCheckbox, el("span", "", t.autoSyncLabel));

    const autoOpenToggle = el("label", "ua-toggle");
    const autoOpenCheckbox = document.createElement("input");
    autoOpenCheckbox.type = "checkbox";
    autoOpenCheckbox.checked = state?.autoOpenCanvas !== false;
    autoOpenCheckbox.addEventListener("change", async () => {
      try {
        await api.backend.invoke("settings.setAutoOpenCanvas", { enabled: autoOpenCheckbox.checked });
        state.autoOpenCanvas = autoOpenCheckbox.checked;
        say(t.done, "ok");
      } catch (error) {
        say(`${t.failed}: ${error?.message || error}`, "error");
      }
    });
    autoOpenToggle.append(autoOpenCheckbox, el("span", "", t.autoOpenLabel));

    const togglesWrap = el("div", "ua-actions");
    togglesWrap.append(autoToggle, autoOpenToggle);
    head.append(togglesWrap);

    card.append(head, el("p", "ua-hint", t.syncCardHint));

    const field = el("label", "ua-field");
    field.append(el("span", "ua-field-label", "Ardot MCP URL"));
    const urlInput = el("input", "ua-input");
    urlInput.type = "url";
    urlInput.value = state?.ardotUrl || "https://ardot.tencent.com/mcp";
    urlInput.placeholder = "https://ardot.tencent.com/mcp";
    field.append(urlInput);
    card.append(field);

    const actions = el("div", "ua-actions ua-actions-left");

    const syncAllBtn = el("button", "ua-btn", t.syncAllBtn);
    syncAllBtn.type = "button";
    syncAllBtn.dataset.variant = "primary";
    syncAllBtn.addEventListener("click", async () => {
      const ids = Array.from(selectedIds);
      if (ids.length === 0) {
        say(t.selectAtLeastOne, "error");
        return;
      }
      say(t.working);
      try {
        const res = await api.backend.invoke("sync.all", {
          url: urlInput.value,
          harnessIds: ids,
          includeSkill: true,
          preferWorkBuddy: true,
        });
        await refreshState();
        const summary = summarizeSyncResult(res, t);
        say(summary.text, summary.kind);
      } catch (error) {
        say(`${t.failed}: ${error?.message || error}`, "error");
      }
    });

    const refreshWbBtn = el("button", "ua-btn", t.syncWorkBuddyBtn);
    refreshWbBtn.type = "button";
    refreshWbBtn.addEventListener("click", async () => {
      const ids = Array.from(selectedIds);
      if (ids.length === 0) {
        say(t.selectAtLeastOne, "error");
        return;
      }
      say(t.working);
      try {
        const res = await api.backend.invoke("ardot.syncWorkBuddy", {
          url: urlInput.value,
          harnessIds: ids,
        });
        if (!res.ok && res.message) {
          say(`${t.failed}: ${res.message}`, "error");
          return;
        }
        await refreshState();
        const summary = summarizeSyncResult(res, t);
        say(summary.text, summary.kind);
      } catch (error) {
        say(`${t.failed}: ${error?.message || error}`, "error");
      }
    });

    const testBtn = el("button", "ua-btn", t.testBtn);
    testBtn.type = "button";
    testBtn.addEventListener("click", async () => {
      say(t.working);
      try {
        const res = await api.backend.invoke("ardot.test", { url: urlInput.value });
        const detail = res.serverInfo?.name
          ? `${res.message} · ${res.serverInfo.name} ${res.serverInfo.version || ""}`.trim()
          : res.message;
        const kind = res.ok ? "ok" : res.needsLogin ? "info" : "error";
        say(`${res.ok ? t.done : t.failed}: ${detail}`, kind);
      } catch (error) {
        say(`${t.failed}: ${error?.message || error}`, "error");
      }
    });

    const loginBtn = el("button", "ua-btn", t.loginBtn);
    loginBtn.type = "button";
    loginBtn.addEventListener("click", async () => {
      say(t.working);
      try {
        const res = await api.backend.invoke("ardot.login", { url: urlInput.value });
        if (res?.loginUrl && typeof window !== "undefined" && typeof window.open === "function") {
          window.open(res.loginUrl, "_blank", "noopener,noreferrer");
        }
        say(res.message, res.ok ? "ok" : "error");
      } catch (error) {
        say(`${t.failed}: ${error?.message || error}`, "error");
      }
    });

    const removeBtn = el("button", "ua-btn", t.removeSelectedBtn);
    removeBtn.type = "button";
    removeBtn.dataset.variant = "danger";
    removeBtn.addEventListener("click", async () => {
      const ids = Array.from(selectedIds);
      if (ids.length === 0) {
        say(t.selectAtLeastOne, "error");
        return;
      }
      say(t.working);
      try {
        const res = await api.backend.invoke("ardot.remove", { harnessIds: ids });
        await refreshState();
        say(`${t.done}: removed from ${res.removedCount} AI(s)`, "ok");
      } catch (error) {
        say(`${t.failed}: ${error?.message || error}`, "error");
      }
    });

    actions.append(syncAllBtn, refreshWbBtn, testBtn, loginBtn, removeBtn);
    card.append(actions);

    // Harness Matrix
    const list = el("div", "ua-harness-list");
    for (const h of state?.harnesses || []) {
      const row = el("div", "ua-harness-row");
      const main = el("div", "ua-harness-main");
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = selectedIds.has(h.id);
      cb.addEventListener("change", () => {
        if (cb.checked) selectedIds.add(h.id);
        else selectedIds.delete(h.id);
      });

      const meta = el("div", "ua-harness-meta");
      const titleRow = el("div", "ua-harness-title");
      titleRow.append(el("span", "", h.name));

      const detectPill = el("span", "ua-pill", h.detected ? t.detected : t.notDetected);
      detectPill.dataset.kind = h.detected ? "ok" : "muted";
      titleRow.append(detectPill);

      const statusText = h.configured
        ? h.hasAuth
          ? t.statusReady
          : t.statusUrlOnly
        : t.statusNone;
      const statusPill = el("span", "ua-pill", statusText);
      statusPill.dataset.kind = h.configured && h.hasAuth ? "ok" : h.configured ? "warn" : "muted";
      titleRow.append(statusPill);

      meta.append(titleRow, el("code", "ua-path", h.configPath));
      main.append(cb, meta);

      const rowActions = el("div", "ua-actions");
      const oneSync = el("button", "ua-btn", t.rowSync);
      oneSync.type = "button";
      oneSync.dataset.size = "sm";
      oneSync.addEventListener("click", async () => {
        say(t.working);
        try {
          const res = await api.backend.invoke("sync.all", {
            url: urlInput.value,
            harnessIds: [h.id],
            includeSkill: false,
            preferWorkBuddy: true,
          });
          await refreshState();
          const summary = summarizeSyncResult(res, t);
          say(summary.text, summary.kind);
        } catch (error) {
          say(`${t.failed}: ${error?.message || error}`, "error");
        }
      });

      const oneRemove = el("button", "ua-btn", t.rowRemove);
      oneRemove.type = "button";
      oneRemove.dataset.size = "sm";
      oneRemove.dataset.variant = "danger";
      oneRemove.disabled = !h.configured;
      oneRemove.addEventListener("click", async () => {
        say(t.working);
        try {
          await api.backend.invoke("ardot.remove", { harnessIds: [h.id] });
          await refreshState();
          say(`${t.done}: ${h.name}`, "ok");
        } catch (error) {
          say(`${t.failed}: ${error?.message || error}`, "error");
        }
      });

      rowActions.append(oneSync, oneRemove);
      row.append(main, rowActions);
      list.append(row);
    }
    card.append(list);

    // Status & Activation Notes
    const note = el("div", "ua-note");
    note.append(el("strong", "", t.tokenTitle));
    const expiryInfo = state?.ardotTokenExpiresAt ? ` · ${t.expires} ${state.ardotTokenExpiresAt}` : "";
    note.append(el("p", "ua-hint", `${formatAuthLabel()}${expiryInfo}。${t.newThreadHint}`));
    if (state?.lastAutoSync && !state.lastAutoSync.skipped && !state.lastAutoSync.error) {
      const okNames = (state.lastAutoSync.harnesses || []).filter((r) => r.ok).map((r) => r.name);
      if (okNames.length > 0) {
        note.append(el("p", "ua-hint", `${t.autoSyncSummaryPrefix}${okNames.join(" / ")}`));
      }
    }
    if (state?.workBuddyMessage && state?.ardotTokenSource === "none") {
      note.append(el("p", "ua-hint", state.workBuddyMessage));
    }
    card.append(note);

    const loginNote = el("div", "ua-note");
    loginNote.append(el("strong", "", t.loginTitle));
    loginNote.append(el("p", "ua-hint", t.loginHint));
    loginNote.append(el("code", "ua-cmd", "codex mcp login ardot"));
    card.append(loginNote);

    container.append(card);
    return container;
  }

  function renderPersonaTab() {
    const wrap = el("div", "ua-card");
    const head = el("div", "ua-card-head");
    head.append(el("h2", "ua-card-title", t.personaTitle));

    const actions = el("div", "ua-actions");
    const copyButton = el("button", "ua-btn", t.copy);
    copyButton.type = "button";
    copyButton.dataset.variant = "primary";
    copyButton.addEventListener("click", async () => {
      const ok = await copyText(persona);
      say(ok ? t.copied : t.copyFailed, ok ? "ok" : "error");
    });
    actions.append(copyButton);
    head.append(actions);
    wrap.append(head, el("p", "ua-hint", t.personaHint));

    const body = el("textarea", "ua-code");
    body.readOnly = true;
    body.spellcheck = false;
    body.value = persona;
    wrap.append(body);

    const foot = el("div", "ua-actions ua-actions-left");
    const installButton = el("button", "ua-btn", state?.skillInstalled ? t.reinstallSkill : t.installSkill);
    installButton.type = "button";
    installButton.dataset.variant = "primary";
    installButton.addEventListener("click", async () => {
      try {
        say(t.working);
        const result = await api.backend.invoke("persona.install");
        await refreshState();
        say(`${t.done}: ${result.path}`, "ok");
      } catch (error) {
        say(`${t.failed}: ${error?.message || error}`, "error");
      }
    });

    const removeButton = el("button", "ua-btn", t.removeSkill);
    removeButton.type = "button";
    removeButton.dataset.variant = "danger";
    removeButton.disabled = !state?.skillInstalled;
    removeButton.addEventListener("click", async () => {
      try {
        say(t.working);
        await api.backend.invoke("persona.remove");
        await refreshState();
        say(t.done, "ok");
      } catch (error) {
        say(`${t.failed}: ${error?.message || error}`, "error");
      }
    });

    const reloadButton = el("button", "ua-btn", t.refresh);
    reloadButton.type = "button";
    reloadButton.addEventListener("click", async () => {
      try {
        persona = (await api.backend.invoke("persona.get")).markdown;
        renderTabs();
        say(t.done, "ok");
      } catch (error) {
        say(`${t.failed}: ${error?.message || error}`, "error");
      }
    });

    foot.append(installButton, removeButton, reloadButton);
    wrap.append(foot);

    const paths = el("div", "ua-paths");
    paths.append(el("h3", "ua-subhead", t.paths));
    paths.append(pathRow(t.skillPath, state?.skillPath || ""));
    paths.append(pathRow(t.agySkillsConfig, state?.agySkillsConfig || ""));
    wrap.append(paths);
    return wrap;
  }

  function renderDocsTab() {
    const wrap = el("div", "ua-card");
    wrap.append(el("h2", "ua-card-title", t.docsTitle));
    const list = el("ol", "ua-list");
    for (const line of t.docs) {
      list.append(el("li", "", line));
    }
    wrap.append(list);

    const paths = el("div", "ua-paths");
    paths.append(el("h3", "ua-subhead", t.paths));
    paths.append(pathRow(t.skillPath, state?.skillPath || ""));
    for (const h of state?.harnesses || []) {
      paths.append(pathRow(h.name, h.configPath));
    }
    wrap.append(paths);
    return wrap;
  }

  function pathRow(label, value) {
    const row = el("div", "ua-path-row");
    row.append(el("span", "ua-path-label", label));
    row.append(el("code", "ua-path", value));
    return row;
  }

  persona = (await api.backend.invoke("persona.get")).markdown;
  await refreshState();

  const stopLocale = api.onLocaleChange(() => {
    t = dict(api);
    titleEl.textContent = t.title;
    subtitleEl.textContent = t.subtitle;
    tabButtons.forEach((button, index) => {
      button.textContent = t.tabs[index];
    });
    renderBadges();
    renderTabs();
  });

  return () => {
    stopLocale();
    root.replaceChildren();
  };
}

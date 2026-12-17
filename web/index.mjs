const TAB_ID = "ardot-canvas";
const STORAGE_LAST_FILE_KEY = "ua:last-ardot-canvas:v1";
const ARDOT_FILE_RE = /\/file\/(\d+)(?:[/?#]|$)/i;
const BARE_FILE_ID_RE = /^\d{6,}$/;

export const GENERATE_APP_PROMPT =
  "将当前画布中的设计稿生成应用，严格还原设计稿中的布局结构、配色、圆角、间距等视觉细节。";

const ICONS = {
  file: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="1.5" width="12" height="13" rx="2.5" fill="#49AB69"/><path d="M5.5 10.5L8 5.2L10.5 10.5M6.3 9H9.7" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  refresh: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.2 8A5.2 5.2 0 1 1 11.7 4.3M13.2 2.5V5.2H10.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  download: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 2.5V10.2M8 10.2L5.2 7.5M8 10.2L10.8 7.5M3 12.8H13" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  edit: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 3H4.5A1.5 1.5 0 0 0 3 4.5V11.5A1.5 1.5 0 0 0 4.5 13H11.5A1.5 1.5 0 0 0 13 11.5V7M11.6 2.4L13.6 4.4L8 10H6V8L11.6 2.4Z" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  code: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="1.8" y="2.2" width="12.4" height="11.6" rx="2.6" stroke="currentColor" stroke-width="1.35"/><path d="M5.6 6.1L3.9 8L5.6 9.9M10.4 6.1L12.1 8L10.4 9.9M8.7 5.4L7.3 10.6" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  share: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.5 3.2L13.5 7.2L9.5 11.2V8.8C6.2 8.8 4.1 9.9 2.6 12.4C3.1 8.8 5.2 5.6 9.5 5.4V3.2Z" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

export function parseArdotLink(rawInput) {
  const raw = String(rawInput || "").trim();
  if (!raw) return null;
  if (BARE_FILE_ID_RE.test(raw)) {
    return {
      fileId: raw,
      nodeId: null,
      fileUrl: `https://ardot.tencent.com/file/${raw}`,
    };
  }
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase();
  if (!host.endsWith("ardot.tencent.com")) {
    return null;
  }
  if (parsed.pathname.includes("/login") && parsed.searchParams.get("redirect")) {
    return parseArdotLink(parsed.searchParams.get("redirect"));
  }
  const pathMatch = parsed.pathname.match(ARDOT_FILE_RE);
  const fileId = pathMatch?.[1] || parsed.searchParams.get("file_id");
  if (!fileId || !/^\d+$/.test(fileId)) {
    return null;
  }
  const nodeId = parsed.searchParams.get("node_id") || null;
  const canonicalUrl = `https://ardot.tencent.com/file/${fileId}${
    nodeId ? `?node_id=${encodeURIComponent(nodeId)}` : ""
  }`;
  return { fileId, nodeId, fileUrl: canonicalUrl };
}

export function buildSilentAuthUrl({ baseUrl, code, redirect }) {
  const origin = String(baseUrl || "https://ardot.tencent.com").replace(/\/+$/, "");
  const url = new URL(`${origin}/drive/authorize-handoff`);
  url.searchParams.set("code", code);
  url.searchParams.set("redirect", redirect);
  return url.toString();
}

function buildEmbedUrl(baseUrl, fileId, nodeId) {
  const origin = String(baseUrl || "https://ardot.tencent.com").replace(/\/+$/, "");
  const url = new URL("/embed", origin);
  url.searchParams.append("host", "mcp-app");
  if (nodeId) url.searchParams.append("node_id", nodeId);
  if (fileId) {
    url.searchParams.append("file_id", fileId);
    url.searchParams.append("timestamp", String(Date.now()));
  }
  return url.toString();
}

function readSavedCanvas() {
  try {
    const raw = sessionStorage.getItem(STORAGE_LAST_FILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveLastCanvas(info) {
  try {
    sessionStorage.setItem(STORAGE_LAST_FILE_KEY, JSON.stringify(info));
  } catch {
    // Ignore storage quota / privacy mode errors.
  }
}

function findLatestArdotLinkInDocument() {
  const anchors = document.querySelectorAll('a[href*="ardot.tencent.com"]');
  for (let i = anchors.length - 1; i >= 0; i -= 1) {
    const a = anchors[i];
    if (a.closest("[data-ua-canvas-root]")) continue;
    const parsed = parseArdotLink(a.getAttribute("href") || a.href);
    if (parsed) {
      const label = (a.textContent || "").trim();
      return {
        ...parsed,
        title: label && !/^https?:\/\//i.test(label) ? label.slice(0, 48) : "",
      };
    }
  }
  return null;
}

function createEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function createIconBtn({ iconSvg, tooltip, ariaLabel }) {
  const btn = createEl("button", "ua-icon-btn");
  btn.type = "button";
  btn.innerHTML = iconSvg;
  btn.dataset.tooltip = tooltip;
  btn.setAttribute("aria-label", ariaLabel || tooltip);
  return btn;
}

async function copyPlainText(value) {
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

function triggerBase64Download({ fileName, mimeType, base64 }) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || "application/octet-stream" });
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = blobUrl;
  a.download = fileName || "ardot-export";
  a.dataset.uaExternalLink = "true";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
}

function extractContextSubmittedText(payload) {
  const blocks = payload?.params?.content || payload?.content;
  if (!Array.isArray(blocks)) return "";
  return blocks
    .filter((b) => b && b.type === "text" && typeof b.text === "string")
    .map((b) => b.text.trim())
    .filter(Boolean)
    .join("\n\n");
}

export async function activate(api) {
  let autoOpenCanvas = true;
  try {
    const settings = await api.storage.get();
    autoOpenCanvas = settings?.autoOpenCanvas !== false;
  } catch {
    autoOpenCanvas = true;
  }
  const stopStorageWatch = api.storage.onChange((next) => {
    autoOpenCanvas = next?.autoOpenCanvas !== false;
  });
  api.track(stopStorageWatch);

  const openCanvasTab = (target) => {
    const parsed = parseArdotLink(target?.fileUrl || target?.fileId);
    if (!parsed) return false;
    const payload = {
      fileId: parsed.fileId,
      nodeId: target?.nodeId || parsed.nodeId || null,
      fileUrl: parsed.fileUrl,
      title: target?.title || "",
    };
    saveLastCanvas(payload);
    return api.rightSidebar.openTab(TAB_ID, {
      params: payload,
      revealIfOpened: true,
    });
  };

  const unregisterTab = api.rightSidebar.registerTab({
    id: TAB_ID,
    title: { en: "Ardot Canvas", "zh-CN": "Ardot 画布" },
    description: {
      en: "Auto-logged-in interactive Ardot canvas with Generate App toolbar.",
      "zh-CN": "自动免登的实时 Ardot 画布，支持一键「生成应用」、导出与浏览器免登编辑。",
    },
    icon: api.assets.url("assets/icon.png"),
    pinInStrip: true,
    keepMounted: true,
    multiple: false,
    render(container, tabCtx) {
      const root = createEl("div", "ua-canvas-root");
      root.dataset.uaCanvasRoot = "true";

      // Header bar matching Ardot's clean action toolbar
      const bar = createEl("div", "ua-canvas-bar");
      const titleWrap = createEl("div", "ua-canvas-title-wrap");
      const fileIcon = createEl("span", "ua-canvas-file-icon");
      fileIcon.innerHTML = ICONS.file;
      const statusDot = createEl("span", "ua-canvas-dot");
      statusDot.title = "待打开";
      const titleBtn = createEl("button", "ua-canvas-title-btn", "Ardot 画布（点击切换链接）");
      titleBtn.type = "button";
      titleWrap.append(fileIcon, titleBtn, statusDot);

      const actions = createEl("div", "ua-canvas-actions");
      const refreshBtn = createIconBtn({ iconSvg: ICONS.refresh, tooltip: "刷新画布" });

      const dlWrap = createEl("div", "ua-menu-wrap");
      const dlBtn = createIconBtn({ iconSvg: ICONS.download, tooltip: "下载" });
      const dlMenu = createEl("div", "ua-menu");
      dlMenu.hidden = true;
      const dlPdf = createEl("button", "ua-menu-item", "下载 PDF");
      dlPdf.type = "button";
      const dlPptx = createEl("button", "ua-menu-item", "下载 PPTX");
      dlPptx.type = "button";
      dlMenu.append(dlPdf, dlPptx);
      dlWrap.append(dlBtn, dlMenu);

      const editExtBtn = createIconBtn({ iconSvg: ICONS.edit, tooltip: "浏览器免登编辑" });
      const genAppBtn = createIconBtn({ iconSvg: ICONS.code, tooltip: "生成应用" });
      genAppBtn.dataset.uaAction = "generate-app";
      const shareBtn = createIconBtn({ iconSvg: ICONS.share, tooltip: "复制分享链接" });

      actions.append(refreshBtn, dlWrap, editExtBtn, genAppBtn, shareBtn);
      bar.append(titleWrap, actions);

      // Collapsible URL input bar for manually opening any Ardot file ID / link
      const urlBar = createEl("form", "ua-url-bar");
      urlBar.hidden = true;
      const input = createEl("input", "ua-canvas-input");
      input.type = "text";
      input.placeholder = "粘贴 Ardot 画布链接或数字 ID…";
      const goBtn = createEl("button", "ua-canvas-btn ua-canvas-btn--primary", "免登打开");
      goBtn.type = "submit";
      urlBar.append(input, goBtn);

      const stage = createEl("div", "ua-canvas-stage");
      const iframe = createEl("iframe", "ua-canvas-frame");
      iframe.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups");
      iframe.setAttribute("allow", "clipboard-read; clipboard-write; fullscreen");
      iframe.title = "Ardot Live Canvas";

      const overlay = createEl("div", "ua-canvas-overlay");
      const overlayTitle = createEl("h3", "ua-canvas-overlay-title", "Ardot 免登实时画布");
      const overlayDesc = createEl(
        "p",
        "ua-canvas-overlay-desc",
        "点击左侧对话中的 Ardot 链接，或点上方标题输入画布链接，即可自动免登并实时查看绘制效果。",
      );
      const retryBtn = createEl("button", "ua-canvas-btn ua-canvas-btn--primary", "重试免登");
      retryBtn.type = "button";
      retryBtn.hidden = true;
      overlay.append(overlayTitle, overlayDesc, retryBtn);

      const toastEl = createEl("div", "ua-canvas-toast");
      stage.append(iframe, overlay);
      root.append(bar, urlBar, stage, toastEl);
      container.replaceChildren(root);

      let currentTarget = null;
      let activeToken = "";
      let activeBaseUrl = "https://ardot.tencent.com";
      let bootstrappedOrigin = false;
      let pendingNavFile = false;
      let reqId = 0;
      let loadTokenSeq = 0;
      let disposed = false;
      let toastTimer = null;
      const pendingEmbedReqs = new Map();

      function showToast(text) {
        toastEl.textContent = text;
        toastEl.dataset.visible = "true";
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          delete toastEl.dataset.visible;
        }, 2600);
      }

      function setStatus(state, tip) {
        statusDot.dataset.state = state;
        statusDot.title = tip;
      }

      function showOverlay(title, desc, showRetry = false) {
        overlayTitle.textContent = title;
        overlayDesc.textContent = desc;
        retryBtn.hidden = !showRetry;
        overlay.hidden = false;
      }

      function hideOverlay() {
        overlay.hidden = true;
      }

      function cancelAllPendingEmbed(reason = "Cancelled") {
        for (const { reject, timer } of pendingEmbedReqs.values()) {
          clearTimeout(timer);
          reject(new Error(reason));
        }
        pendingEmbedReqs.clear();
      }

      function executeEmbedCommand(method, params, timeoutMs = 20000) {
        return new Promise((resolve, reject) => {
          const id = ++reqId;
          const timer = setTimeout(() => {
            if (pendingEmbedReqs.has(id)) {
              pendingEmbedReqs.delete(id);
              reject(new Error(`Embed command timeout: ${method}`));
            }
          }, timeoutMs);
          pendingEmbedReqs.set(id, { resolve, reject, timer });
          iframe.contentWindow?.postMessage(
            { type: "embed:command", id, method, params },
            "*",
          );
        });
      }

      function resolveActiveSessionId() {
        return tabCtx.sessionId || api.session?.getActive?.()?.id || "";
      }

      async function sendPromptToChat(text, labelForToast) {
        const sessionId = resolveActiveSessionId();
        if (!sessionId) {
          await copyPlainText(text);
          showToast("未检测到活动会话，已复制指令到剪贴板");
          return false;
        }
        try {
          const res = await api.backend.invoke("chat.sendMessage", { sessionId, message: text });
          if (res?.ok) {
            showToast(res.queued ? `${labelForToast}（会话忙碌，已自动排队）` : labelForToast);
            return true;
          }
          await copyPlainText(text);
          showToast(`直发失败，已复制到剪贴板：${res?.message || "请手动粘贴"}`);
          return false;
        } catch (error) {
          await copyPlainText(text);
          showToast(`直发异常，已复制到剪贴板：${error?.message || error}`);
          return false;
        }
      }

      const handleEmbedMessage = (event) => {
        if (disposed || event.source !== iframe.contentWindow) return;
        const data = event.data;
        if (!data || typeof data !== "object" || typeof data.type !== "string") return;
        if (!data.type.startsWith("embed:")) return;

        if (data.type === "embed:response" && pendingEmbedReqs.has(data.id)) {
          const pending = pendingEmbedReqs.get(data.id);
          clearTimeout(pending.timer);
          pendingEmbedReqs.delete(data.id);
          if (data.error) pending.reject(new Error(data.error.message || "Embed command error"));
          else pending.resolve(data.data);
          return;
        }

        if (data.type === "embed:event" && data.event === "INITIALIZED") {
          if (!activeToken) return;
          setStatus("loading", "正在注入免登凭证…");
          executeEmbedCommand("SAVE_TOKENS", { authToken: activeToken })
            .then(() => {
              bootstrappedOrigin = true;
              executeEmbedCommand("CONFIGURE_APP", { needsRelay: false }).catch(() => {});
              if (pendingNavFile && currentTarget?.fileId) {
                pendingNavFile = false;
                setStatus("loading", "正在加载画布…");
                iframe.src = buildEmbedUrl(activeBaseUrl, currentTarget.fileId, currentTarget.nodeId);
              }
            })
            .catch((err) => {
              setStatus("error", "免登失败");
              showOverlay(
                "Ardot 免登令牌校验失败",
                err?.message || "请前往「UI 设计师 · Ardot」插件页刷新 WorkBuddy 凭证后重试。",
                true,
              );
            });
          return;
        }

        if (data.type === "embed:event" && data.event === "EDITOR_READY") {
          setStatus("ready", "已免登 · 实时画布");
          hideOverlay();
          return;
        }

        if (data.type === "embed:event" && data.event === "CONTEXT_SUBMITTED") {
          const text = extractContextSubmittedText(data.data);
          if (text) {
            sendPromptToChat(text, "已将画布选中内容发到对话");
          }
          return;
        }

        if (data.type === "embed:event" && data.event === "CONTEXT_ATTACHED") {
          const nodes = data.data?.nodes;
          if (Array.isArray(nodes) && nodes.length > 0) {
            const summary = nodes.map((n) => `${n.name} (${n.id})`).join("、");
            copyPlainText(`引用 Ardot 画布节点：${summary}`).then(() => {
              showToast(`已复制 ${nodes.length} 个选中节点引用`);
            });
          }
        }
      };

      window.addEventListener("message", handleEmbedMessage);

      async function loadTarget(rawTarget, forceRebootstrap = false) {
        const parsed = parseArdotLink(rawTarget?.fileUrl || rawTarget?.fileId || rawTarget);
        if (!parsed) {
          setStatus("idle", "待打开");
          titleBtn.textContent = "Ardot 画布（点击粘贴链接）";
          urlBar.hidden = false;
          showOverlay(
            "Ardot 免登实时画布",
            "点击左侧对话中的 Ardot 链接，或在上方粘贴画布链接，即可自动免登并实时查看绘制过程。",
            false,
          );
          return;
        }

        const seq = ++loadTokenSeq;
        cancelAllPendingEmbed("Switching canvas");
        currentTarget = {
          ...parsed,
          nodeId: rawTarget?.nodeId || parsed.nodeId || null,
          title: rawTarget?.title || "",
        };
        saveLastCanvas(currentTarget);
        input.value = currentTarget.fileUrl;
        urlBar.hidden = true;
        const displayTitle = currentTarget.title || `Ardot · ${currentTarget.fileId}`;
        titleBtn.textContent = displayTitle;
        tabCtx.setTitle(displayTitle);

        setStatus("loading", "获取免登令牌…");
        showOverlay("正在自动免登 Ardot…", "已复用本机 WorkBuddy 凭证，无需扫码。", false);

        let tokenResp;
        try {
          tokenResp = await api.backend.invoke("ardot.getEditorToken");
        } catch (error) {
          if (disposed || seq !== loadTokenSeq) return;
          setStatus("error", "令牌获取失败");
          showOverlay("无法连接插件后台", error?.message || String(error), true);
          return;
        }

        if (disposed || seq !== loadTokenSeq) return;
        if (!tokenResp?.ok || !tokenResp.token) {
          setStatus("error", "需要授权");
          showOverlay(
            "尚未获取有效的 Ardot 免登令牌",
            tokenResp?.message || "请打开「UI 设计师 · Ardot」插件页同步 WorkBuddy 凭证或登录 Ardot。",
            true,
          );
          return;
        }

        activeToken = tokenResp.token;
        activeBaseUrl = tokenResp.baseUrl || "https://ardot.tencent.com";
        if (forceRebootstrap) bootstrappedOrigin = false;

        if (!bootstrappedOrigin) {
          pendingNavFile = true;
          iframe.src = buildEmbedUrl(activeBaseUrl, null, null);
        } else {
          pendingNavFile = false;
          setStatus("loading", "正在切换画布…");
          iframe.src = buildEmbedUrl(activeBaseUrl, currentTarget.fileId, currentTarget.nodeId);
        }
      }

      // Header Actions
      titleBtn.addEventListener("click", () => {
        urlBar.hidden = !urlBar.hidden;
        if (!urlBar.hidden) input.focus();
      });

      urlBar.addEventListener("submit", (event) => {
        event.preventDefault();
        loadTarget(input.value, false);
      });

      refreshBtn.addEventListener("click", () => {
        if (currentTarget) loadTarget(currentTarget, true);
        else loadTarget(input.value, true);
      });

      retryBtn.addEventListener("click", () => {
        if (currentTarget) loadTarget(currentTarget, true);
      });

      // Download PDF / PPTX via official EXPORT_FILE embed command
      dlBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        dlMenu.hidden = !dlMenu.hidden;
      });

      async function handleExport(format) {
        dlMenu.hidden = true;
        if (!currentTarget) {
          showToast("请先打开一个画布");
          return;
        }
        showToast(`正在导出 ${format.toUpperCase()}…`);
        try {
          const res = await executeEmbedCommand("EXPORT_FILE", { format }, 45000);
          const files = res?.files || [];
          if (files.length === 0) {
            showToast("画布无可导出内容");
            return;
          }
          for (const file of files) {
            triggerBase64Download(file);
          }
          showToast(`已导出 ${files.length} 个 ${format.toUpperCase()} 文件`);
        } catch (error) {
          showToast(`导出失败：${error?.message || error}`);
        }
      }
      dlPdf.addEventListener("click", () => handleExport("pdf"));
      dlPptx.addEventListener("click", () => handleExport("pptx"));

      const closeMenuOnDocClick = (event) => {
        if (!dlMenu.hidden && !dlWrap.contains(event.target)) {
          dlMenu.hidden = true;
        }
      };
      document.addEventListener("click", closeMenuOnDocClick);

      // Open in external browser with official GET_HANDOFF_CODE silent login
      editExtBtn.addEventListener("click", async () => {
        if (!currentTarget) {
          showToast("请先打开一个画布");
          return;
        }
        let targetUrl = currentTarget.fileUrl;
        try {
          const res = await executeEmbedCommand("GET_HANDOFF_CODE", undefined, 8000);
          if (res?.code) {
            targetUrl = buildSilentAuthUrl({
              baseUrl: activeBaseUrl,
              code: res.code,
              redirect: currentTarget.fileUrl,
            });
          }
        } catch {
          // Fall back to direct fileUrl if handoff code unavailable.
        }
        window.open(targetUrl, "_blank", "noopener,noreferrer");
        showToast("已在新窗口打开编辑器");
      });

      // </> Generate App button: posts the exact prompt straight to the active CodexHost thread
      genAppBtn.addEventListener("click", async () => {
        if (!currentTarget) {
          showToast("请先打开一个画布");
          return;
        }
        genAppBtn.disabled = true;
        try {
          await sendPromptToChat(GENERATE_APP_PROMPT, "已发送「生成应用」到当前会话");
        } finally {
          genAppBtn.disabled = false;
        }
      });

      // Share link: PREPARE_SHARE_LINK -> clipboard
      shareBtn.addEventListener("click", async () => {
        if (!currentTarget) {
          showToast("请先打开一个画布");
          return;
        }
        try {
          await executeEmbedCommand("PREPARE_SHARE_LINK", undefined, 8000);
        } catch {
          // Best-effort share permission upgrade.
        }
        const ok = await copyPlainText(currentTarget.fileUrl);
        showToast(ok ? "链接已复制" : "复制失败");
      });

      const stopParamsWatch = tabCtx.onParamsChange((nextParams) => {
        if (nextParams && (nextParams.fileId || nextParams.fileUrl)) {
          loadTarget(nextParams, false);
        }
      });

      const initial =
        (tabCtx.params && (tabCtx.params.fileId || tabCtx.params.fileUrl) ? tabCtx.params : null) ||
        findLatestArdotLinkInDocument() ||
        readSavedCanvas();
      loadTarget(initial, false);

      return () => {
        disposed = true;
        clearTimeout(toastTimer);
        cancelAllPendingEmbed("Tab disposed");
        window.removeEventListener("message", handleEmbedMessage);
        document.removeEventListener("click", closeMenuOnDocClick);
        stopParamsWatch();
        iframe.src = "about:blank";
      };
    },
  });
  api.track(unregisterTab);

  // Intercept clicks on any Ardot file link in CodexHost chat so it opens auto-logged-in instead of QR login.
  const handleDocumentClick = (event) => {
    if (event.defaultPrevented) return;
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    const target = event.target;
    if (!(target instanceof Element)) return;
    const anchor = target.closest("a[href]");
    if (!anchor || anchor.hasAttribute("data-ua-external-link")) return;
    const parsed = parseArdotLink(anchor.getAttribute("href") || anchor.href);
    if (!parsed) return;

    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") {
      event.stopImmediatePropagation();
    }
    const label = (anchor.textContent || "").trim();
    openCanvasTab({
      ...parsed,
      title: label && !/^https?:\/\//i.test(label) ? label.slice(0, 48) : "",
    });
  };
  document.addEventListener("click", handleDocumentClick, true);
  api.track(() => document.removeEventListener("click", handleDocumentClick, true));

  // Auto-open newly streamed Ardot canvas links in the active thread while AI draws.
  const seenFileIds = new Set();
  let suppressAutoOpenUntil = Date.now() + 800;

  function snapshotExistingLinks() {
    seenFileIds.clear();
    suppressAutoOpenUntil = Date.now() + 800;
    const anchors = document.querySelectorAll('a[href*="ardot.tencent.com"]');
    for (const a of anchors) {
      const parsed = parseArdotLink(a.getAttribute("href") || a.href);
      if (parsed) seenFileIds.add(parsed.fileId);
    }
  }

  snapshotExistingLinks();
  const stopSessionWatch = api.session.onChange(() => {
    snapshotExistingLinks();
  });
  api.track(stopSessionWatch);

  function scanNodeForNewArdotLink(node) {
    if (!autoOpenCanvas || Date.now() < suppressAutoOpenUntil) return;
    if (!(node instanceof Element)) return;
    if (node.closest("[data-ua-canvas-root]")) return;

    const candidates = node.matches?.('a[href*="ardot.tencent.com"]')
      ? [node]
      : Array.from(node.querySelectorAll?.('a[href*="ardot.tencent.com"]') || []);

    for (const anchor of candidates) {
      if (anchor.hasAttribute("data-ua-external-link")) continue;
      const parsed = parseArdotLink(anchor.getAttribute("href") || anchor.href);
      if (!parsed || seenFileIds.has(parsed.fileId)) continue;
      seenFileIds.add(parsed.fileId);
      const label = (anchor.textContent || "").trim();
      openCanvasTab({
        ...parsed,
        title: label && !/^https?:\/\//i.test(label) ? label.slice(0, 48) : "",
      });
      break;
    }
  }

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const added of mutation.addedNodes) {
        scanNodeForNewArdotLink(added);
      }
    }
  });
  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
  }
  api.track(() => observer.disconnect());

  return () => {
    observer.disconnect();
    document.removeEventListener("click", handleDocumentClick, true);
  };
}

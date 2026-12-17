# UI Designer + Ardot (All AI)

[CodexHost](https://github.com/BytePioneer-AI/codex-host) 统一 Host 扩展（`manifestVersion: 2`），集 **全 AI 共享 UI 设计师 Skill**、**多引擎 Ardot MCP 统一同步**、**右侧边栏免登实时 Ardot 画布** 与 **一键「生成应用」工具栏** 于一体。

## 核心能力

1. **全 AI 共享 UI 设计师技能**
   - 启用插件后自动将 `ui-designer` 部署到 `~/.agents/skills/ui-designer/SKILL.md`，补齐 Antigravity 技能索引与 Gemini CLI 共享链接，并清理旧版 `~/.codex/skills/ui-designer` 重复副本。
   - CodexHost 对话框输入 `/` 即可在全局 Skills 列表直接选中 `ui-designer`，Codex / Antigravity / Claude Code / Gemini CLI / pi 共用同一份技能。
2. **多 AI 引擎 Ardot MCP 统一增量同步**
   - 自动检测并按原生格式增量写入本机已安装的 **Codex**、**Antigravity (agy)**、**Gemini CLI**、**Claude Code**、**Cursor**、**OpenCode** 配置。
   - 自动解密复用本机 WorkBuddy 已授权的 Ardot 凭证（仅写本地配置文件，令牌绝不回传界面、不打日志）。
   - 修改任意配置文件前自动生成 `.bak-<时间戳>` 备份，仅增删 `ardot` 一项，UTF-8 无 BOM 原子写入。
3. **右侧边栏自动免登实时 Ardot 画布**
   - 在 CodexHost Web 右侧边栏常驻「Ardot 画布」标签页；点击聊天中的 Ardot 链接（或 AI 绘图输出新画布链接时自动弹出），通过官方 `get_editor_token` + `/embed` `SAVE_TOKENS` 握手自动免登，左聊右看实时绘制，无需微信扫码。
4. **顶部工具栏与画布联动**
   - **`</>` 生成应用**：点击直接向左侧当前会话发送「将当前画布中的设计稿生成应用，严格还原设计稿中的布局结构、配色、圆角、间距等视觉细节。」（通过 CodexHost 本地 HTTP 运行时接口直发，零子进程调用，空闲直发、忙碌自动排队）。
   - **刷新画布（`↻`）**、**下载 PDF / PPTX（`↓`）**、**浏览器免登打开编辑（`✏️`）**、**复制分享链接（`🔗`）**，以及画布内选中节点直接发送到左侧对话。

## 安装方式

- **方式一（推荐）**：在 CodexHost 插件中心直接安装，或在「插件中心 → 导入插件 → 本地 .zip」导入最新 Release 的 `ui-designer-ardot.zip`。
- **方式二**：在「插件中心 → 导入插件 → GitHub」填入本仓库地址 `https://github.com/xiaero/codexhost-ui-designer-ardot`。

## 安全与边界说明

- 纯 Node.js 内置模块实现，**不使用 `eval`、`new Function` 或 `child_process`**。
- 仅在用户本机读写已检测到的 AI 配置文件中的 `ardot` 项与共享技能目录，所有写操作前均保留时间戳备份。
- 右侧边栏免登画布及工具栏适用于 CodexHost Web；多引擎同步与管理页同时支持 CodexHost Desktop 与 Web。

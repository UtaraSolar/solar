# 管理中心 ·「系统维修与 AI」（2026-12-21，Claude）

本目录只含这次改动的文件（admin.mjs 等其他管理页文件仍以 Codex 本机源码为准）。
线上 workshop-beta 部署 `d7313699`（基于 `3b6a2146` ← `0c08db83`）。未登录管理员时，区块显示在登录卡下方，可单独用。

- `system/system-admin.mjs`：新区块。用内部工作站 spower-crm 超级管理员帐号登录（Firebase REST），令牌只放内存。
- `system/maint.mjs` / `ai.mjs` / `visits.mjs` / `dashboard.mjs` / `status.mjs`：从 sync/2026-12 的 ai-client、ai-service 复制。
  改动：维修通知层在管理页不显示；访问统计只保留查看，不记录本页访问；endpoint 固定正式网关。
- `desk.mjs`：导航加 `system` 分组；`index.html`：载入新 css/mjs。
- `_headers` 的 `/admin/*` CSP connect-src 加了 `https://securetoken.googleapis.com https://spower-ai-gateway.weiqianchan33.workers.dev`。
- 依赖：`spower-ai-gateway` ALLOWED_ORIGINS 已含 spower-tools 网域（PR #22）。

⚠️ 下次从本机整站部署 workshop-beta 前，先把这些文件和 _headers 改动合进本机源码。

# 内部工作站（spower-internal）退役方案

> 草案 · 2026-12-21 · Claude 起草，Wei 决定。本文只是计划，执行任何一步前都要先经 Wei 确认。

## 0. 目标与原则

- 目标：同事只用工具中心（spower-tools）。spower-internal 不再加新功能，最后关闭。
- 原则：**先搬走、再转址、最后才关闭**；每一步都能回退；不删除 Firebase 数据。
- 退役期间，spower-internal 只修 bug、不加功能（冻结）。

## 1. 依赖盘点（已核实）

| # | 依赖 | 现状 | 退役影响 |
|---|------|------|----------|
| 1 | **AG 协议生成器** | 工具中心的「协议生成器」链接到 `spower-internal.pages.dev/agreement/`（正式 AG） | 关站后 AG 全部失效。**最大阻碍** |
| 2 | 旧报价工具 | 正式版工具中心 2.0.5 仍链接 `spower-internal.pages.dev/quotation/`；beta 3.0 已改用自己的 `/quotation/workbench` | 3.0 上线后才能断开 |
| 3 | **安卓 App**（spower-mobile） | Capacitor 直接加载 `https://spower-internal.pages.dev` | 关站后 App 打开即空白 |
| 4 | AI 网关 `spower-ai-gateway` | `ALLOWED_ORIGINS` 只有 `spower-internal.pages.dev` | AG 搬家后，AI 整理功能会被 CORS 挡住 |
| 5 | 公告 Worker、意见反馈 | 允许来源包含 spower-internal | 要补上新网域 |
| 6 | Firebase `spower-crm` | 客户 Kanban、tech_jobs、project_records、团队业绩 | 数据保留；但内部工作站是 CRM 的唯一界面 |
| 7 | **浏览器本机资料** | AG 草稿、报价记录、看板设定等都存在 spower-internal 网域的 localStorage | 换网域后同事**看不到旧草稿**，需要导出／导入 |
| 8 | Service Worker／PWA | 内部工作站有 sw.js，部分手机安装成 App 图标 | 关站后图标仍会打开旧缓存，要用"退役版 SW"清除并转址 |
| 9 | GitHub → Pages 自动部署 | `UtaraSolar/solar` 连接 spower-internal（正式自动部署已关，预览仍开） | 最后一步断开 |
| 10 | 外部分享过的链接 | 同事可能在 WhatsApp 发过 `spower-internal…/agreement/`、`/quotation/` | 关站要保留转址，不能直接 404 |

**Wei 已确认（2026-12-21）**：
- CRM（客户 Kanban、Tech 工作台）没人在用 → **停用**，不搬家；Firebase 数据保留并备份。
- 顺序：**跳过阶段 A**，直接 B → C，最后 D。
- 安卓 App 没人在用 → **停止分发**，不改指向。

## 2. 阶段计划

### ~~阶段 A · 冻结与观察~~（Wei 决定跳过）
1. 内部工作站加一条公告：「本站将于 X 月迁移到工具中心」。
2. 开启访问统计，记录哪些页面还有人用。
3. 确认上面 3 个待定问题。

### 阶段 B · 搬家（第 3–5 周）
1. **AG 搬到工具中心**（进行中：预览 `ag-release-preview`，见 PR #21，Word/PDF 已与正式版逐字一致）：以 beta 里的 `ag-beta/agreement/` 为基础，正式版 AG 迁到 `spower-tools.pages.dev/agreement/`，功能、模板与 V23.6 计算链保持不变；用合成数据做 Word/PDF 全量回归。
2. AI 网关 `ALLOWED_ORIGINS` 加上 `https://spower-tools.pages.dev`（旧网域先保留）。
3. 公告、反馈、投票 Worker 的允许来源补上新网域（顺便修 beta 的 CORS 问题）。
4. **本机资料迁移**：不用写新功能。正式版 AG 已有「草稿管理 → 导出草稿文件」和「导入草稿」。
   - 公告提前 2 周提醒同事：在旧站导出 `SPOWER_AG_Draft.json`，到新 AG 导入。
   - 旧站不需要改动（符合「不动正式版 AG」的硬性条件）。
5. CRM：停用（没人在用）。数据保留在 Firebase，阶段 D 统一导出备份。
6. 安卓 App：没人在用，停止分发；`spower-mobile/` 在阶段 D 随仓库一起存档。

### 阶段 C · 转址（第 6 周起，至少保留 3 个月）
> **硬性条件（Wei，2026-12-21）**：工具中心的 AG 还在 beta，正式版 AG 必须照常可用。
> 在新 AG 正式发布并经 Wei 签核之前，`spower-internal.pages.dev/agreement/`（以及它用到的 `ai-client/`、`vendor/`、模板与 `ag-*.js`）**一律不转址、不改动、不关闭**；转址只处理其他页面。
> 新 AG 发布后，才另外排定 `/agreement/` 的转址日期。
>
> **Wei 补充**：阶段 C 要等工具中心 3.0（含 AG）从 beta 转正之后才开始；在那之前只做阶段 B 的准备工作。
1. spower-internal 换成"转址版"：
   - `/agreement/*` → **暂不转址**（见上方硬性条件），新 AG 正式发布后才转到 `spower-tools.pages.dev/agreement/…`
   - `/quotation/*` → `spower-tools.pages.dev/quotation/workbench`
   - 其他页面 → 工具中心首页，并显示一句说明
2. 部署"退役版 Service Worker"：清除旧缓存、注销自己，再把页面转到工具中心（`/agreement/` 除外）。
3. **保留一个专用入口（Wei 要求）**：完整的旧站另外部署到 Pages 的分支网址，例如 `legacy-<随机码>.spower-internal.pages.dev`，**不做转址**，只有 Wei 知道网址。
   - 建议再加 Cloudflare Access（只允许 Wei 的 Google 帐号登录），免得网址外流后被人打开。
   - 这个入口的浏览器资料（草稿等）与正式网域分开，仅用来查看旧资料或紧急使用。
   - 阶段 D 关站时一并关闭，或依 Wei 决定保留。
4. 观察转址日志，直到访问量接近 0。

### 阶段 D · 关闭（转址 3 个月后）
1. 导出 Firebase 数据备份，加密存放（D 盘或公司云端）。
2. 断开 GitHub 与 spower-internal 的连接；仓库改为存档。
3. 视情况删除 Pages 项目（删除前再请 Wei 确认一次）。

## 3. 回退方案

- 任何阶段出问题：在 Cloudflare 把 spower-internal 回滚到 `a19040e8`（2026-12-18）或之后最近一次正常部署。
- 转址期间旧站内容不删，随时可以切回。
- Firebase 数据全程不动。

## 4. 验收清单（每阶段结束时由小Q复测）

- [ ] AG：住宅／商业 Word、PDF、草稿恢复、签名、双重确认（合成数据）
- [ ] AI 整理在新网域可用
- [ ] 旧链接全部正确转址，没有 404
- [ ] 手机上已安装的旧图标会打开工具中心
- [ ] 同事的旧草稿可导出、可导入

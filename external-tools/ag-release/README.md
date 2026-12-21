# AG 转正预览（ag-release-preview）

预览网址：<https://ag-release-preview.spower-tools.pages.dev/ag-beta/agreement/?lang=zh>
（工具中心内：<https://ag-release-preview.spower-tools.pages.dev/?lang=zh#ag>）
部署：`352c508e`（branch `ag-release-preview`），基于 workshop-beta `0692cf5f`，只替换 `/ag-beta/*`。workshop-beta 与正式站都没动。

## 组成方式：正式版为底，beta 外观叠上去

| 来源 | 文件 |
|---|---|
| **正式版 AG 170.46 原封不动**（spower-internal `/agreement/`，2026-12-21 抓取） | 模板 `ag-template-20261112.js`、`ag-pdf-template-20261112.js`；`ag-core/validation/equipment/clauses/pdf-export.js`；`agreement/` 下全部功能文件（含 `custom-word.js`、`custom-pdf.js`、`workspace.js`、`file-import.js`、`import-flow.js`、`draft-safety.js`、`catalog.js`、`picker-beta.*`、`shared-feedback.js`、`update-vote-ui.js`）；`vendor/`（含 `fontkit`）；`ai-client/`；`notice-client.*` |
| **beta 外观**（沿用 workshop-beta 现有文件） | `../beta.css`、`../gold.css`、`christmas.css/.mjs`、`/season21.css` |
| **beta 外观，改了文字** | `beta.js`、`gold.js`：「AG SAMPLE / 仅限测试」→「SPOWER / 转正前预览 · 正式模板」 |
| **不再使用** | `sample-policy.js`（假资料限制）、beta 的虚构模板 `QA-SYNTHETIC-1`、beta 版 `workspace.js` 等样本改动；正式版的玫瑰开屏 `opening.*`、`rose.css`、`/xmas26/live.mjs`（改用 beta 的雪夜外观） |
| **新增** | 页顶提示条「转正前预览 · 使用正式模板与功能 · 发布前请勿外传」 |

`index.html` = 正式版 `index.html` − 开屏/玫瑰/节日特效/已退役的 rebate + beta 外观 + 冬季装饰 + 预览提示条。

## 测试结果（Playwright，合成资料）

- 同一组合成资料，分别在**正式版**和**预览版**生成 Word 与 PDF：
  - 1440px、390px 两种宽度：**Word 正文完全一致**（34,845 字，文件结构一致）；**PDF 18 页，文字完全一致**。
- 模板版本 `2026-11-12`；`fontkit`、自定义 Word/PDF 已载入；页面上没有 `AG SAMPLE / TEST ONLY / SYNTHETIC` 字样。
- 独立打开、在工具中心内打开（手机、桌面）都正常，没有横向溢出、没有页面错误。

## 布局调整（`fc205bc4`）

- 单独打开：公告压成一行；「下一版，你来选」移到顶栏；工作区从 ~450px 提到 171px（桌面）。
- 在工具中心内：公告与投票隐藏（中心已有）；侧栏开工具后收成 64px 图标栏，悬停展开。
- 预览的中心标签：「AG · 样本」→「协议生成器 / 转正前预览 · 正式模板」（`root-overrides/dashboard.mjs`，只用于预览）。

## 已知限制（转正时一起处理）

1. **AI 整理不可用**：`ai-client/config.mjs` 只认 `spower-internal.pages.dev`，在其他网域自动关闭；维护状态检查会连到 staging 网关并被 CORS 挡下（控制台报错，无影响）。转正时要：改 `config.mjs` 的正式网域判断 + AI 网关 `ALLOWED_ORIGINS` 加工具中心网域（需 Wei 批准）。
2. ~~维护模式路径~~ **已修（`4619f821`）**：`maintenance.mjs` 现在同时认 `/agreement/` 和 `/ag-beta/agreement/`，「仅 AG 维护」在两个路径都会生效。
3. **投票**（`update-vote-ui.js`）在预览网域读不到，正式网域正常。
4. **草稿不互通，但不用写新功能**：正式版 AG 本来就有「草稿管理 → 导出草稿文件（`SPOWER_AG_Draft.json`）」和「导入草稿」。同事在旧站导出、在新站导入即可（每台设备一份草稿，≤ 2 MB）。
5. 正式版 `opening.mjs` 的性能补丁（PR #16）不影响这里，因为预览没用那套开屏。

## 转正前四项（2026-12-21 15:40，Claude，未部署）

线上 workshop-beta = `5bb9fa45`（回退点 `77ec9b63`）。本分支 `ag-beta/` 的 51 个文件已用 Pages 资产哈希逐个核对，与 `5bb9fa45` 完全一致。

- [x] **1. `ai-client/config.mjs`**：正式网域加入 `spower-tools.pages.dev`、`workshop-beta.spower-tools.pages.dev`（网关 `ALLOWED_ORIGINS` 已含这两个，已在线上核对）。注意：这会让 **workshop-beta 的 AI 整理、维护状态、访问统计接正式网关**，用的是正式额度，访问也会算进正式统计。
- [ ] **2. `_headers`**：`/ag-beta/*` 的 CSP `connect-src` 要加投票服务。线上 `_headers` 不能经 API 读回，仓库里也没有，要用 `5bb9fa45` 当时上传的那份（Codex 本机版本）来改。
- [x] **3. AI 整理三个文件**：`agreement/ai-import.mjs`、`ai-client/session.mjs`、`ai-service/status.mjs`，取自 main `3ac9deb`，哈希与 spower-internal 正式部署 `2c006f72` 逐字节一致。
- [ ] **4. 清测试标识**：`/ag-beta/index.html`（旧样本页）、文件头「synthetic-only」、外壳 `workspace.mjs` 里的「AG · TEST ONLY」。这些线上文件不在仓库里（仓库的 `workspace.mjs` 与线上哈希不同），要先取得线上版本才能改。

部署方式不变：以 `5bb9fa45` 的文件清单为底，只换上面这些路径，先部署到 `ag-wb-candidate` 跑四组冒烟测试，再上 workshop-beta。

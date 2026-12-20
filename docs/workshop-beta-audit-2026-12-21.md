# Workshop Beta（工具中心 3.0）全面检查 · 2026-12-21

检查对象：`workshop-beta.spower-tools.pages.dev`，部署 `8f95cfa9`（600 个文件）。
方法：下载全部 271 个文本源文件，做语法检查、引用检查和安全检查；21 个页面在手机 390px 和桌面 1280px 下实际打开，记录错误、请求失败和横向溢出；另外测了响应头、性能和基础无障碍。

## 结论

没有发现会让工具崩溃或算错金额的问题：所有 JS/JSON 语法正确，21 个页面都能打开，没有横向溢出，按钮都有名称、图片都有 alt。
下面这些问题按**正式上线前必须处理**的顺序排列。

## 🔴 上线前必须处理

1. **6 个文件写死了 `workshop-beta` 网域**：`dashboard.mjs`、`account.mjs`、`quotation/site-layout-upload.mjs`、`quotation/private-scratch-loader.mjs`、`quotation/quote-live-firebase.mjs`、`quotation/workshop-private-history.mjs`。
   其中 3 处是 `location.origin === 'https://workshop-beta…'` 判断，`private-scratch-loader` 的 `ROOT` 也固定为 beta。3.0 发布到 `spower-tools.pages.dev` 后，**私人报价副本、版面上传、即时报价同步、动效**等功能可能失效或被跳过。
   Wei 说明：这是在做 Google 登录与云端保存时刻意限定在 beta（Firebase 授权网域）。所以现在不用改，但 **3.0 上线到正式网域那天要一起切换**，建议集中到一个设定文件，切换时只改一处。
2. **beta 上读不到共享银行费率**：`spower-tools-rates` 只允许 `spower-tools.pages.dev`。分期页会退回默认费率，并显示「共享费率暂不可用…请核实」，处理方式是对的，但 beta 测不到真实费率。
3. **beta 上投票读不到**：`spower-update-voting` 的允许来源不含 workshop-beta（就是控制台那条 CORS 错误）。
   Wei 确认：正常，不处理（上线到正式网域后自然恢复）。

## 🟠 建议尽快处理

4. **手机首次打开太重**：圣诞主题第一次打开约 4.4 MB、90 个请求，其中两段 mp4 约 2.7 MB。另外 `spower-opening-logo.png`（603 KB）和 `spower-official-logo-transparent.png`（496 KB）每个主题都会加载。
   建议：两张 logo 转成 WebP 并缩到实际显示尺寸（预计各 < 60 KB）；mp4 只在开屏需要时才加载，用流量模式（Save-Data）的手机则跳过。
5. **重复和废弃文件**：`quotation/` 下 `chunk-*.js` 有 3 份相同的 416 KB 文件，`html2canvas`、`purify`、`jspdf` 各有 2–3 份，`private-scratch-app.js` 是 568 KB 的另一份报价程序，`rebate/` 已退役。不影响功能，但让部署变大、维护变难。

## 🟡 小问题

6. **CSS 指向不存在的图片**：`home-app.css` → `/rooftop-workspace.webp`；`quotation/original.css` → `/spower-projects.jpg`、`/spower-team-official.jpg`。对应的样式没有被使用，所以看不出影响，建议清理。
7. **工具 iframe 的 sandbox 同时有 `allow-scripts` 和 `allow-same-origin`**：工具和工具中心同一网域，所以 sandbox 等于没有保护。目前工具都是自家页面，风险低；以后如果嵌入外部页面，就不能沿用这个设定。
8. **`/index.html` 跳转**少了 `no-store`（已在 `8f95cfa9` 补回）。

## ✅ 检查过、没问题

- 所有 `postMessage` 处理都检查了来源（`origin` / `source`）。
- 公告内容用 `textContent` 渲染，没有 HTML 注入风险。
- 管理页走 Firebase 登录，再由 Worker 验证管理员身份。
- Service Worker 只在离线时为 4 个页面提供离线页，不会把旧版本卡在缓存里。
- 节日时间窗：圣诞 12/15–12/27、跨年 12/27–1/4、新春 2027/1/30–2/21（大年初一 2/6）、开斋节 3/8–3/13，切换逻辑会避开正在输入的表单。
- CSP、Permissions-Policy、no-store 等响应头与上一版一致（逐路由比对 338 个路由）。

## 已在本次修复（PR #19）

- 跨年／新春／开斋节开屏透明（`--shade` 变量冲突）
- 报价页工具栏合成一排，次要操作收进「更多」
- 手机上 Mochi 按钮挡住搜索框
- 报价入口统一、金额差异提示、登录提示压缩

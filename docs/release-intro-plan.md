# SPOWER 外部工具中心 3.0｜更新介绍与首次引导

> 2026-12-21 · 设计草案，供 Wei 和外部中心负责人审阅。仅此文档，无实现、合并或部署授权。

## 1. 设计方向：一束光打开工作台

**主方案：一段开场，五张可操作的更新卡。** 用户第一眼看见现有 SPOWER 开屏的金色光线「解锁」成迷你工作台：光轨变成导航，AG、报价、测算三张卡依次点亮。后续每屏只用一个能解释功能的动作，而不是整页放烟花。用户控制翻页；目标 30 秒内读完。首次需走完每张有效卡，最后按「开始使用」；无自动倒计时或等待动画的限制。

不选第二段全屏影片：既重复现有节日开屏，又会挡赶着报价的人。不只用一张静态公告：扫得快，但看不出新版是怎样把工具放在一起。静态公告保留作低动效模式和帮助入口的降级方案。

**现况依据：** Workshop 首页已有品牌／节日两套开屏、三语选择和轻量刷新反馈；工作台按需创建并保留 AG、报价、ROI、分期 iframe，切换工具会保留表单。3.0 介绍只属于外壳，不接管工具路由、动画、输入、登录或数据。现有 Workshop 资料是用于对照的源码子集，不是部署包。AG 正式模板在独立预览验证中；已知旧草稿跨域不可见，专属维护判断、投票及 AI 仍有限制。本介绍不承诺这些都已解决，也不宣传未验收的自动同步。

## 2. 触发、版本与重看

| 场景 | 建议行为 |
| --- | --- |
| 新用户首次抵达正式 3.0 首页 | 若发布配置启用，待主页可用、已有开屏结束且无更高优先级弹窗，自动展示；不要求登录。 |
| 从旧内部工作站迁来的用户 | 同一引导，第 5 屏额外显示简短迁移提示。只接受由批准的旧站迁移入口传递的通用标记，或用户主动选「我从旧版过来」；入口标记仅用于文案，不作身份凭证，不用来源网址猜测，不跨域读历史或草稿。旧书签直达工具时不拦截。 |
| 同浏览器已看完 | 3.0 不再自动弹；首页「帮助 → 重看更新介绍」可手动查看，作为独立帮助视图，可返回帮助，不重播开屏或显示「跳过」。**只有已确认看完同版本、却意外重新自动触发时**才显示「跳过」供脱离，并保留原完成记录。换设备或清浏览器数据可能被视为首次。 |
| 工具深链接、工具中的 iframe，或工作台被嵌入 | 不弹、不加载介绍资源，保留当前路由和表单；以后回到干净的顶层首页才可判定资格。任何签名、预览、导出、编辑中的工具不被打断。 |
| 刷新／同时开多标签／浏览器拒绝储存 | 同一标签未读完刷新时，在合资格首页恢复到最后确认的步骤，不重播开屏；其他标签收到完成记录后取消待弹。无法读写状态时不强制全屏，可从帮助手动打开静态版，不显示「跳过」。 |

- 用独立内容版本 `spower-release-intro:3.0` 记浏览器本地状态（仅完成；进行中的步骤另记于会话），不存身份、草稿内容或浏览行为。中英马共用同一状态；小补丁不重弹；下一次大版本由负责人显式切换，测试域不污染正式域。只有依序看完有效卡并按最后一步「开始使用」才记完成。首次不放跳过、关闭叉或点遮罩关闭；Esc 不消除引导，浏览器原生返回／关页不劫持、不算完成，再进可继续。不要把未读、旧版完成或无法读取状态当成可跳过。若初始化异常或模块超时（建议 1.5 秒上限），用三语、纯文字的同一套步骤降级；降级也失败则放行首页、不记完成、不循环弹，避免把用户锁在空白页。
- 弹层顺序：阻断操作的维护提示优先，迁移、登录、公告等依现有外壳规则各自显示；介绍无权掩盖或连弹。主页尚未就绪、用户开始打开工具或操作、或其他公告占用时，当次让路，保留首页重看入口，不在操作中补弹。
- 手机 390px：单栏，卡图在上、标题与文案紧接其下；一屏只突出一个 CTA，底部安全区内固定按钮，无横滑；触控滑动若采用只是补充，前后按钮始终可用。桌面 1440px：居中双栏（左文字，右示意图），两侧留边，步骤和前后按钮始终可见。两端同一内容，按文字放大能力重新排版。

## 3. 五屏故事线与三语文案

每格为「标题／一句说明」，只显示当前语言。图稿用品牌资产、插画或完全合成的假表单，不放客户资料、真实合同内容、签名或内部界面截图。

| 屏 | 中文 | EN | BM | 画面及交互 |
| --- | --- | --- | --- | --- |
| 1 · 新中心 | 新工具中心，开工更快／常用工具集中在同一个入口，打开就能开始。 | Meet the new Tool Centre / Your everyday tools are now in one place. | Kenali Pusat Alat baharu / Semua alat yang biasa anda guna kini di satu tempat. | 开屏最后一束金线无缝接到第一张导航卡，另外两张卡亮起，显出新工作台。 |
| 2 · 新 AG | 新版 AG，正式合同模板／填写合同资料，再预览或导出 Word 和 PDF。 | The new AG, with official templates / Fill in agreement details, then preview or export to Word or PDF. | AG baharu dengan templat rasmi / Isi butiran perjanjian, kemudian pratonton atau eksport ke Word atau PDF. | 表单卡向合同页展开，金线勾出步骤栏、表单、预览三块区域；Word 与 PDF 标签最后点亮。 |
| 3 · 报价与工具 | 报价和测算，一个入口／从首页就能打开报价、投资回报和分期工具，不用再找不同链接。 | Quotes and calculators, in one place / Open quotations, ROI and instalment tools right from the home page. | Sebut harga dan kalkulator di satu tempat / Buka alat sebut harga, pulangan pelaburan dan ansuran terus dari halaman utama. | 三张卡像工具抽屉依次露出；点示意卡只高亮并显示标签，不提前打开工具或重置表单。 |
| 4 · 节日主题 | Mochi 换装，工具照常用／在指定节日，Mochi 和工具中心会换上节日造型。 | Seasonal looks, same tools / Mochi and the Tool Centre get a festive look on selected holidays. | Gaya perayaan, alat yang sama / Pada musim perayaan terpilih, Mochi dan Pusat Alat tampil dengan gaya perayaan. | 用户可点一次「试换装」：常态金色和当季已验收皮肤在同一张卡切换，Mochi 眨眼；不改变全站主题、不自动播声音。 |
| 5 · 开始 | 现在，开工／回到首页，打开你现在要用的工具。 | Ready to get started? / Go to the home page and open the tool you need. | Sedia untuk bermula? / Kembali ke halaman utama dan buka alat yang anda perlukan. | 金色引导线收进主按钮；点完关闭并把焦点交还给主页工具区。迁移人群看到一条可展开提示。 |

| 界面控件 | 中文 | EN | BM |
| --- | --- | --- | --- |
| 前后 | 上一步／下一步 | Back / Next | Kembali / Seterusnya |
| 首次完成 | 开始使用 | Get started | Mula sekarang |
| 已读但意外重弹时才显示 | 跳过 | Skip | Langkau |
| 自选互动 | 试换装 | Try a festive look | Cuba gaya perayaan |
| 重看 | 重看更新介绍 | See what’s new | Lihat semula kemas kini |
| 迁移 | 我从旧版过来／查看迁移指引 | I’m moving from the old workspace / View migration guide | Saya beralih dari ruang kerja lama / Lihat panduan peralihan |

- 语言沿用外壳：显式有效链接选项 → 手动保存的单语 → 浏览器语言 → 外壳默认。三语切换更新同一步的文案、按钮、步骤读屏标签及语言标记；不回第 1 屏、不重播、不重置已读。发布前请复核实际外壳选项优先级；现有 iframe 的部分 BM 会回退 EN，不能宣传「全部工具已三语化」。
- AG 正式模板和导出只在转正回归通过后才按此文案宣传；若未通过，不把预览包装成正式。节日／Mochi 的造型只展示验收过的内容；未准备好就整屏移除、自动改成四屏，不用空按钮，也不新增节日承诺。

## 4. 动效与性能门槛

- 沿用官方标志、深色与暖金、少量星尘；全年版不是圣诞背景。首屏只做一次光到导航的短过渡（目标 320ms），换页 180–240ms，以透明度和位移为主。节日开屏与介绍共用末帧构图及焦点交接：最多一层开屏／引导可见。既有品牌开屏与介绍分开记状态；结束开屏不算看完介绍。开屏缺失或异常时，合资格首次用户直接进入静态第 1 屏，不为衔接等待。已读误弹时才可用「跳过」；不能初始化就走上述降级。
- **无缝衔接是硬门槛。** 在同一安全区内对齐官方 Logo、金线起点和背景亮度，390px／1440px 分别定锚点。引导首屏与既有开屏共用视觉锚点；引导可交互且首帧就绪才接管，同一帧交接唯一可见层与键盘焦点。下一层未就绪就交回已渲染首页，绝不拉长开屏等待。进第 5 屏后主按钮同位置收束到首页首个工具区；已读误弹后的跳过、手动重看及降级皆不闪白，不先露出旧导航，不重画一遍 Logo。
- 星空仅在短过渡内有限粒子，停靠后静态；切页、隐藏标签、关闭或回工具后全部停止。不引入视频、音频、动图库或额外字体。系统开启 [减少动态效果](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion) 时，直接用清晰静态卡，禁位移、粒子、视差、视图过渡及换装动画；交互结果仍可见，不依赖动画结束才能操作。
- 首屏额外传输 **≤150,000 bytes**（含等待期间的推测抓取，禁止把后面几屏偷预载）。建议分配：状态与交互逻辑 ≤25 KB，样式 ≤12 KB，三语文字 ≤8 KB，响应式首屏 WebP ≤75 KB，小图标/其他 ≤5 KB，保留 25 KB 余量，既有开屏若因介绍额外抓取则计入。后续每屏 WebP ≤50 KB，仅真正打开该屏才取图；首次进入直接工具、已读或未启用时只允许极小资格检查，不下载图或引导包。
- 验收使用同一发布候选开启/关闭引导做冷缓存对照（关闭缓存、禁 SW 测首次访问，另测正常 SW 和温缓存）；在 390px 与 1440px 记录 Network 从启动至首屏稳定的新增资源传输字节及请求，Slow 4G 下前后按钮与完成不等图片，已读误弹的「跳过」亦可立即生效，检查关弹后无存活动画回调。失败则改回轻量静态卡或手动入口，不延误工具可用。

## 5. 迁移提示：给下一步，不先吓人

放第 5 屏主按钮下方，短句＋按需展开；非迁移用户可到帮助查看，不先弹「退役」警告。切换到新中心不等于旧站停用，不指定相对日期，不自动备份／导入、不索取客户资料。旧 AG 未经 Wei 签核和排期前保留原入口。链接仅指向批准的迁移说明；没验收旧→新导入时用下表默认句，不显示「自动搬家」或退役时间。等确认导入、确切停用日期及范围后，再走独立公告审批，不借此 PR 转址、关站或改网关。

| 中文 | EN | BM |
| --- | --- | --- |
| 从旧内部工作站过来？旧入口暂时仍可使用；如有旧草稿，请先保留在原浏览器，按迁移指引操作。停用安排会另行通知。 | Moving from the old internal workspace? The old link still works for now. Keep any drafts in the original browser and follow the migration guide. We’ll announce any retirement plans separately. | Beralih daripada ruang kerja dalaman lama? Pautan lama masih boleh digunakan buat masa ini. Simpan draf dalam pelayar asal dan ikut panduan peralihan. Sebarang penamatan akan dimaklumkan secara berasingan. |

迁移指南经双向回归后可加一句：在旧 AG 的「草稿管理」导出备份文件，再在新 AG 导入并核对，确认前勿清除旧浏览器资料。使用原浏览器和旧网域，而非以为登录就会看到草稿。验收必须用合成资料，不在预览或公开仓库保存任何客户数据。

## 6. 验收与交接

以下是候选版的验收条件，**不是本草案已执行的测试**。

- [ ] 390px Android 实机及 1440px 桌面 Chrome（注明系统/浏览器）；测试安全区、横向不溢出、键盘和 200% 文字缩放；正常与节日开屏都不会叠层或闪旧导航。录屏逐帧验开屏末帧→介绍首帧→回到首页，Logo／光线无跳位，无空白帧、双 Logo、瞬间换底或重复开屏；慢网和快速连点也检查。
- [ ] 新访客、迁移入口、既有读者分开；首次无跳过/关闭叉，点遮罩和 Esc 不绕过，只有读到最后并按开始才记完成；原生返回和刷新不误记完成；已读不自动弹，强制模拟同版本已读误弹时才出现「跳过」并能离开。手动重看、多标签、拒绝储存、模块加载失败、换版本、直接进入 #ag/#quotation、独立工具和 iframe 皆符合规则。回到首页不会盖正在操作的用户。
- [ ] 中／EN／BM 三种浏览器首访及手动切换；在第 3 屏换语言仍在原步，无缺字、中英文混排或焦点跳失。键盘可离开控件、关闭后焦点还给开启位置；正常朗读步骤。
- [ ] 低动效、慢网、资源被挡、标签切到后台和控制台：没有新增 JS 错误、未处理 promise、孤立的帧回调或额外网络失败；候选版如仍见已知 AG CORS 错误应标出并复核，不报「零错误」。报告附冷缓存字节证据。不启用时用户仍正常使用主页。
- [ ] 用合成资料复查 AG 正式模板、Word/PDF、签名资料及旧草稿导入；报价入口、ROI 和分期正常，切换工具前后保留原表单。对照 README 验证 AI、投票、AG 单独维护开关，并如实列出仍未放行项；不调用真实业务写入。
- [ ] 单独的后续实现 PR；同一模块只由一位负责人写，Claude 正在修改的 `external-tools/workshop/admin/` 不动。公开 PR 不放客户、内部资料、密钥、合同及部署产物。停手前在 PR 写「改了什么／测到哪里／下一步」。Wei 决定实现是否转正、合并与部署。

## 7. 参考基线

- 协作规约：`AGENTS.md` 与 `当前任务.md`，目标 PR base 为 `sync/2026-12`。
- [外部中心 README](https://github.com/UtaraSolar/solar/blob/claude/workshop-ui-fixes/external-tools/README.md) 及同分支 Workshop 的 `index.html`、`workspace.mjs`。它们不必先合入才能评审这份文档；实际动工前重新核对锁定的源码版本。
- [AG 转正预览 README · PR #21](https://github.com/UtaraSolar/solar/blob/52a336afcb6fe4d2afc2d9810c7061a22d28c856/external-tools/ag-release/README.md)；[内部工作站退役方案 · PR #20](https://github.com/UtaraSolar/solar/blob/05963cb925c4b378a2ce9e33bd9259fe5f14718b/docs/internal-retirement-plan.md)。均为设计与验收参照，不表示已上线或批准退役。

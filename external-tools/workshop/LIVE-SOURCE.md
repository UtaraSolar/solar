# 线上源码快照

- 第一个 commit：workshop-beta `b507c187`（2026-12-21 23:55 MYT）线上文件的逐字快照。之前这些改动只在 Cloudflare，GitHub 没有。
- 第二个 commit：Claude 的转正补丁，已部署到测试网址 `ba7986ba`（分支 ag-wb-candidate），还没上 workshop-beta。

不是完整网站，不能整包部署。没有包含：报价云（quote-live*、private-history）、firebase 设定、计算引擎、媒体文件、vendor、报价目录图片。
部署时一律以 Cloudflare 当时最新的 workshop-beta 清单为底，只换有改动的文件。

# 剑网三工具阁（jx3.1441563.xyz）

面向剑网3玩家的自研实用工具聚合主页，部署在 Cloudflare Workers Static Assets。

## 已收录工具

- **竞技场快速剪辑器 (`ArenaClipper.exe`)**：Windows 10/11 x64 单文件离线工具，自动识别并剔除名剑大会排队与过图等待画面，支持 8 张竞技场地图 OCR 识别与 B 站投稿编码导出。

## 后续如何新增工具

1. 若为可下载的本地工具，将安装包或单文件放到 `public/downloads/`（并在 `public/_headers` 中可选配置下载文件名 `Content-Disposition`）；若为在线网页工具，直接使用对应网址即可。
2. 编辑 `public/data/tools.json`，在 `tools` 数组中追加一条工具配置（`type` 支持 `"download"` 或 `"web"`）。
3. 提交代码并部署：

```powershell
git add .
git commit -m "Add new JX3 tool"
git push
npx wrangler deploy
```

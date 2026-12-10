# 华山剑与江南剑 · 剑网三工具（jx3.1441563.xyz）

极简剑网三工具与小游戏聚合主页，部署在 Cloudflare Workers Static Assets。

## 后续如何新增工具或小游戏

1. 若为可下载程序，将文件放入 `public/downloads/`（如需指定中文下载文件名，在 `public/_headers` 配置 `Content-Disposition`），图标放入 `public/assets/`。
2. 编辑 `public/data/tools.json`，在对应分区（`tools` 或 `games`）的 `items` 数组追加一条记录：

```json
{
  "id": "item-id",
  "name": "名称",
  "image": "/assets/icon.png",
  "desc": "一句话功能介绍。",
  "updatedAt": "2026-12-11",
  "size": "3.31 MB",
  "type": "download",
  "url": "/downloads/Tool.exe",
  "fileName": "工具.exe",
  "actionLabel": "下载"
}
```

3. 推送并部署：

```powershell
git add .
git commit -m "Update items"
git push
npx wrangler deploy
```

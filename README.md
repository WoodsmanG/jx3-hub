# 剑网三工具（jx3.1441563.xyz）

极简剑网三工具聚合主页，一行展示一个工具，部署在 Cloudflare Workers Static Assets。

## 后续如何新增工具

1. 若为可下载程序，将文件放入 `public/downloads/`（如需指定中文下载文件名，在 `public/_headers` 中配置 `Content-Disposition`），并在 `public/assets/` 放入缩略图。
2. 在 `public/data/tools.json` 的 `tools` 数组追加一条记录：

```json
{
  "id": "tool-id",
  "name": "工具名称",
  "image": "/assets/tool.png",
  "desc": "一句话说明工具能做什么。",
  "type": "download",
  "url": "/downloads/Tool.exe",
  "fileName": "工具名称.exe",
  "actionLabel": "下载"
}
```

3. 推送并部署：

```powershell
git add .
git commit -m "Add tool"
git push
npx wrangler deploy
```

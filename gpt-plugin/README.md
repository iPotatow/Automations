# GPT Plugin 中文目录

在本目录使用 Node 24 执行 `npm ci && npm run build`。生成的 dist/ 可以放在任意静态子路径。构建时读取仓库 data/manifest.json 并逐片验证哈希和总数。默认离线生成，使用首字母图标。设置 FETCH_ICONS=1 后尝试获取并缓存 WebP 图标，失败时使用首字母。浏览器在本地筛选名称、摘要、开发者、分类和详情预览，点开后再获取完整详情。

在仓库 Settings → Pages → Source 选择 GitHub Actions。首次启用后运行 GPT Plugin Pages。网站代码推送或采集流程结束后会重新构建，仅发布 dist/。原有 Sites 同步独立运行，Pages 不使用 Sites、D1 或 R2。

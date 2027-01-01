# White-Qi.github.io

纯静态博客。源头只有 `posts/` 下的 Markdown：推上去，GitHub Actions 用 `marked` 解析渲染成 HTML 并直接部署到 Pages，同时生成首页列表。

## 写一篇新文章

1. 在 `posts/` 下新建 `任意名字.md`，写标准 Markdown，**不用 front matter、不用 HTML**；`posts/` 里只放 `.md`
2. 第一行写 `# 标题`（没有一级标题时用文件名当标题）
3. 提交并推送：

```bash
git add . && git commit -m "post: 标题" && git push
```

推送后 Actions 自动构建并部署，首页无需手动编辑。

约定：

- **标题**：第一个 `# 一级标题`（代码块里的 `#` 不算），该行会从正文里去掉，避免与页面标题重复
- **日期**：文件在 git 里第一次提交的日期；未提交的新文件用修改时间
- **链接**：`posts/<文件名>.html`，文件名建议用英文/拼音，避免空格
- **图片**：放在根目录 `images/` 下，Markdown 里写相对路径 `![说明](../images/a.png)`（构建时原样复制到站点）
- 支持 GFM：表格、任务列表、删除线、围栏代码块
- **数学公式**：行内 `$a^2+b^2$`，独立成行的块级 `$$ ... $$`；构建时用 KaTeX 预渲染成 HTML，样式和字体随站点自托管，运行时无 JS、无 CDN 依赖
- 删除 md 后对应页面自动消失；生成物（`_site/`）不进 git

## 目录

```
posts/*.md            文章源文件（唯一需要手写的部分）
images/               文章用图（可选）
assets/style.css      全部样式
404.html              404 页
build.mjs             构建脚本：md → _site/
.github/workflows/    Actions：npm ci + npm run build → 部署 Pages
_site/                构建产物（gitignore）
```

## 本地预览

```bash
npm install        # 首次
npm run preview    # 构建并起 http://localhost:8000/
```

或只构建：`npm run build` → 看 `_site/`。

## 站点配置

站点名、描述、页脚在 `build.mjs` 顶部的 `SITE` 里改。

## GitHub Pages 设置

仓库 **Settings → Pages → Source** 必须是 **GitHub Actions**（不是 Deploy from a branch）。

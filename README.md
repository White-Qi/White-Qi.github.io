# White-Qi.github.io

纯静态博客。源头只有 `posts/` 下的 Markdown：推上去，GitHub Actions 用 `marked` 解析渲染成 HTML，同时生成首页列表。

## 写一篇新文章

1. 在 `posts/` 下新建 `任意名字.md`，写标准 Markdown，**不用 front matter、不用 HTML**
2. 第一行写 `# 标题`（没有一级标题时用文件名当标题）
3. 提交并推送：

```bash
git add . && git commit -m "post: 标题" && git push
```

推送后 Actions 自动构建并部署，首页无需手动编辑。

约定：

- **标题**：第一个 `# 一级标题`（代码块里的 `#` 不算），该行会从上文里去掉，避免与页面标题重复
- **日期**：文件在 git 里第一次提交的日期；未提交的新文件用修改时间
- **链接**：`posts/<文件名>.html`，文件名建议用英文/拼音，避免空格
- **图片**：放在 `posts/` 下（如 `posts/img/a.png`），Markdown 里写相对路径 `![说明](img/a.png)`，构建时原样复制
- 支持 GFM：表格、任务列表、删除线、围栏代码块

## 目录

```
posts/*.md            文章源文件（唯一需要手写的部分）
posts/*.html          自动生成的页面（勿手改，构建时重写）
index.html            自动生成的文章列表（勿手改，构建时重写）
assets/style.css      全部样式
404.html              404 页
build.mjs             构建脚本：md → _site/
.github/workflows/    Actions：构建后把生成页提交回 main，Pages 自动发布
_site/                本地预览产物（gitignore）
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

仓库 **Settings → Pages** 保持 **Source: Deploy from a branch → `main` / `/(root)`**。

构建后 Pages 直接托管分支根目录：`index.html` 和 `posts/*.html` 由 Actions 提交（提交信息 `site: rebuild`），不需要任何其他配置。

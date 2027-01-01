# White-Qi.github.io

纯静态博客，无构建步骤、无依赖。

## 目录

```
index.html           文章列表（首页）
posts/hello.html     文章模板，复制它写新文章
assets/style.css     全部样式
404.html             404 页
```

## 写一篇新文章

1. 复制 `posts/hello.html` 为新文件，如 `posts/2027-02-01-xxx.html`，改 `<title>`、`<h1>`、日期和正文（正文放在 `<div class="prose">` 里）。
2. 在 `index.html` 的 `<ol class="posts">` 顶部加一行：

```html
<li>
  <time datetime="2027-02-01">2027-02-01</time>
  <a href="posts/2027-02-01-xxx.html">标题</a>
</li>
```

3. 提交并推送：

```bash
git add . && git commit -m "post: 标题" && git push
```

GitHub Pages 设成 `main` 分支根目录后，推送即自动发布，地址 `https://white-qi.github.io/`。

## 本地预览

```bash
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000/
```

## 改站点名 / 描述

`index.html` 里的 `.site-title` 和 `.site-desc`；站点名也出现在各文章 `<title>` 末尾。

## 常用正文标签

`<h2>` `<h3>` `<p>` `<ul>` `<ol>` `<li>` `<blockquote>` `<pre><code>` `<code>` `<a>` `<img>` `<hr>`

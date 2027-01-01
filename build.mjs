import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { marked } from "marked";
import markedKatex from "marked-katex-extension";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const POSTS_DIR = path.join(ROOT, "posts");
const OUT_DIR = path.join(ROOT, "_site");

const SITE = {
  name: "白起",
  description: "写点东西。",
  footer: "© 2027 白起",
};

marked.use(markedKatex({ throwOnError: false }));

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const plainText = (md) =>
  md
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/[*_~]+/g, "")
    .trim();

/** 取出第一个非代码块内的 `# 标题`，并从正文里移除该行 */
function splitHeading(md) {
  const lines = md.split(/\r?\n/);
  let fenceChar = null;
  for (let i = 0; i < lines.length; i++) {
    const fence = lines[i].match(/^\s*(`{3,}|~{3,})/);
    if (fence) {
      const c = fence[1][0];
      if (!fenceChar) fenceChar = c;
      else if (fenceChar === c) fenceChar = null;
      continue;
    }
    if (fenceChar) continue;
    const h = lines[i].match(/^#\s+(.+?)\s*#*\s*$/);
    if (h) {
      const rest = lines.slice();
      rest.splice(i, 1);
      return { title: plainText(h[1]), body: rest.join("\n") };
    }
  }
  return { title: null, body: md };
}

/** 摘要：第一段普通文字 */
function excerpt(md) {
  let fenceChar = null;
  for (const raw of md.split(/\r?\n/)) {
    const line = raw.trim();
    const fence = line.match(/^(`{3,}|~{3,})/);
    if (fence) {
      fenceChar = fenceChar ? null : fence[1][0];
      continue;
    }
    if (fenceChar || !line) continue;
    if (/^(#|>|\||[-*+]\s|\d+\.\s|!\[)/.test(line)) continue;
    const text = plainText(line);
    if (text) return text.length > 110 ? text.slice(0, 110) + "…" : text;
  }
  return SITE.description;
}

/** 文章日期：git 里第一次提交的日期；未提交则用文件修改时间 */
function postDate(relFile, mtimeMs) {
  try {
    const out = execFileSync("git", ["log", "--format=%cs", "--", relFile], {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    const dates = out.split(/\r?\n/).filter(Boolean);
    if (dates.length) return dates[dates.length - 1];
  } catch {}
  const d = new Date(mtimeMs);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function page({ title, css, description, body, extraHead = "" }) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="stylesheet" href="${css}">${extraHead}
</head>
<body>
<div class="wrap">
${body}
<footer class="site-footer">
    <span>${esc(SITE.footer)}</span>
  </footer>
</div>
</body>
</html>
`;
}

function renderIndex(posts) {
  const items = posts
    .map(
      (p) => `      <li>
        <time datetime="${p.date}">${p.date}</time>
        <a href="posts/${encodeURIComponent(p.slug)}.html">${esc(p.title)}</a>
      </li>`
    )
    .join("\n");

  const body = `  <header class="site-header">
    <a class="site-title" href="index.html">${esc(SITE.name)}</a>
    <p class="site-desc">${esc(SITE.description)}</p>
  </header>

  <main>
    <ol class="posts">
${items}
    </ol>
  </main>
`;
  return page({ title: SITE.name, css: "assets/style.css", description: SITE.description, body });
}

function renderPost(post) {
  const body = `  <article>
    <h1>${esc(post.title)}</h1>
    <p class="meta">${post.date}</p>

    <div class="prose">
${post.html}
      <hr>

      <p><a class="back-link" href="../index.html">← 返回列表</a></p>
    </div>
  </article>
`;
  const hasMath = post.html.includes('class="katex');
  return page({
    title: `${post.title} — ${SITE.name}`,
    css: "../assets/style.css",
    description: post.excerpt,
    extraHead: hasMath ? '\n<link rel="stylesheet" href="../assets/katex/katex.min.css">' : "",
    body,
  });
}

async function main() {
  const entries = await readdir(POSTS_DIR, { withFileTypes: true });
  const mdFiles = entries.filter((e) => e.isFile() && e.name.toLowerCase().endsWith(".md"));
  const posts = [];

  for (const entry of mdFiles) {
    const full = path.join(POSTS_DIR, entry.name);
    const md = await readFile(full, "utf8");
    const slug = entry.name.replace(/\.md$/i, "");
    const { title, body } = splitHeading(md);
    const { mtimeMs } = await stat(full);
    const html = marked
      .parse(body, { gfm: true, breaks: false })
      .replace(/<table>/g, '<div class="table-wrap"><table>')
      .replace(/<\/table>/g, "</table></div>");
    posts.push({
      slug,
      title: title ?? slug,
      date: postDate(path.posix.join("posts", entry.name), mtimeMs),
      excerpt: excerpt(md),
      html,
    });
  }

  posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug, "zh"));

  await rm(OUT_DIR, { recursive: true, force: true });
  await mkdir(path.join(OUT_DIR, "posts"), { recursive: true });
  await writeFile(path.join(OUT_DIR, "index.html"), renderIndex(posts));
  for (const post of posts) {
    await writeFile(path.join(OUT_DIR, "posts", `${post.slug}.html`), renderPost(post));
  }

  // 静态资源：样式、图片、404；posts/ 只放 md，不做复制
  for (const item of ["assets", "images", "404.html"]) {
    const src = path.join(ROOT, item);
    if (existsSync(src)) await cp(src, path.join(OUT_DIR, item), { recursive: true });
  }

  // KaTeX 样式与 woff2 字体（公式在构建时渲染成 HTML，运行时不需要 JS）
  const katexDist = path.join(ROOT, "node_modules", "katex", "dist");
  const katexOut = path.join(OUT_DIR, "assets", "katex");
  await mkdir(path.join(katexOut, "fonts"), { recursive: true });
  await cp(path.join(katexDist, "katex.min.css"), path.join(katexOut, "katex.min.css"));
  for (const f of await readdir(path.join(katexDist, "fonts"))) {
    if (f.endsWith(".woff2")) await cp(path.join(katexDist, "fonts", f), path.join(katexOut, "fonts", f));
  }

  console.log(`built ${posts.length} post(s) → _site/`);
  for (const p of posts) console.log(`  ${p.date}  ${p.slug}.html  ${p.title}`);
}

await main();

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve('.')
const distDir = path.join(root, 'dist-demo')
const serverEntry = path.join(root, 'dist-demo-server', 'entry-server.js')
const routeFile = path.join(root, 'demo', 'routes.json')
const base = `/${(process.env.VITE_BASE || '/').replace(/^\/+|\/+$/g, '')}/`
const normalizedBase = base === '//' ? '/' : base

const routeData = JSON.parse(await readFile(routeFile, 'utf8'))
const { render } = await import(pathToFileURL(serverEntry).href)
const template = await readFile(path.join(distDir, 'index.html'), 'utf8')
const siteUrl = routeData.siteUrl
const routes = routeData.routes

const absoluteUrl = (routePath) => `${siteUrl}${routePath === '/' ? '/' : routePath}`

const headFor = (route) => {
  const alternate = routes.find((item) => item.page === route.page && item.lang !== route.lang)
  const english = route.lang === 'en' ? route : alternate
  const chinese = route.lang === 'zh' ? route : alternate
  const canonical = absoluteUrl(route.path)
  const image = `${siteUrl}/og-image.png`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'SevenEditor',
        url: `${siteUrl}/`,
        inLanguage: route.lang === 'zh' ? 'zh-CN' : 'en',
      },
      {
        '@type': 'SoftwareApplication',
        name: 'SevenEditor',
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Web',
        url: `${siteUrl}/`,
        description: route.description,
        license: 'https://opensource.org/licenses/MIT',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        inLanguage: route.lang === 'zh' ? 'zh-CN' : 'en',
      },
    ],
  }
  return `<title>${escapeHtml(route.title)}</title>
    <meta name="description" content="${escapeHtml(route.description)}" />
    <meta name="robots" content="index,follow" />
    <link rel="canonical" href="${canonical}" />
    <link rel="alternate" hreflang="en" href="${absoluteUrl(english.path)}" />
    <link rel="alternate" hreflang="zh-CN" href="${absoluteUrl(chinese.path)}" />
    <link rel="alternate" hreflang="x-default" href="${absoluteUrl(english.path)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="SevenEditor" />
    <meta property="og:title" content="${escapeHtml(route.title)}" />
    <meta property="og:description" content="${escapeHtml(route.description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:locale" content="${route.lang === 'zh' ? 'zh_CN' : 'en_US'}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(route.title)}" />
    <meta name="twitter:description" content="${escapeHtml(route.description)}" />
    <meta name="twitter:image" content="${image}" />
    <script id="site-jsonld" type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
}

function escapeHtml(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

let baseTemplate = template
  .replace(/<title>[\s\S]*?<\/title>/, '')
  .replace(/\s*<meta\s+name="description"[\s\S]*?\/>/, '')
  .replace(/href="\/favicon\.svg"/g, `href="${normalizedBase}favicon.svg"`)

for (const route of routes) {
  const location = route.path === '/' ? normalizedBase : `${normalizedBase}${route.path.replace(/^\//, '')}`
  const body = render(location, normalizedBase)
  const html = baseTemplate
    .replace('<html lang="en">', `<html lang="${route.lang === 'zh' ? 'zh-CN' : 'en'}">`)
    .replace('</head>', `    ${headFor(route)}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
  const file = route.path === '/'
    ? path.join(distDir, 'index.html')
    : path.join(distDir, route.path.replace(/^\/+|\/+$/g, ''), 'index.html')
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, html)
  console.log(`prerendered ${route.path}`)
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${routes.map((route) => {
  const alternate = routes.find((item) => item.page === route.page && item.lang !== route.lang)
  const english = route.lang === 'en' ? route : alternate
  const chinese = route.lang === 'zh' ? route : alternate
  return `  <url>
    <loc>${absoluteUrl(route.path)}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${absoluteUrl(english.path)}" />
    <xhtml:link rel="alternate" hreflang="zh-CN" href="${absoluteUrl(chinese.path)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl(english.path)}" />
    <changefreq>weekly</changefreq>
    <priority>${route.page === 'landing' ? '1.0' : '0.8'}</priority>
  </url>`
}).join('\n')}
</urlset>
`
await writeFile(path.join(distDir, 'sitemap.xml'), sitemap)
await writeFile(
  path.join(distDir, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
)
await writeFile(
  path.join(distDir, 'llms.txt'),
  `# SevenEditor

> SevenEditor is an open-source, framework-agnostic, Notion-style rich text editor core built on Tiptap. It ships with slash commands, floating toolbars, drag-and-drop blocks, Markdown, tables, code highlighting, KaTeX math and Mermaid diagrams.

## Documentation

- [English documentation](${siteUrl}/docs/)
- [中文文档](${siteUrl}/zh/docs/)
- [Playground](${siteUrl}/playground/)
- [中文 Playground](${siteUrl}/zh/playground/)

## 中文摘要

SevenEditor 是一个开源、框架无关、Notion 风格的富文本编辑器内核，基于 Tiptap。它内置斜杠命令、浮动工具栏、块拖拽、Markdown、表格、代码高亮、KaTeX 公式、Mermaid 图表和可折叠标题。

- [中文文档](${siteUrl}/zh/docs/)
- [中文 Playground](${siteUrl}/zh/playground/)

## Source

- [GitHub repository](https://github.com/CHANG7MING/SevenEditor)

## Notes

- Language: English and Simplified Chinese.
- License: MIT.
- The editor is a DOM-based web core; H5 is supported, and iOS / Android / React Native can host it in a WebView.
`,
)
await writeFile(
  path.join(distDir, '404.html'),
  `<!doctype html><html><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${normalizedBase}"><title>SevenEditor</title><script>location.replace(${JSON.stringify(normalizedBase)})</script></head><body></body></html>`,
)
console.log('prerender complete')

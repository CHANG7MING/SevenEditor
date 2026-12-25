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
const authorUrl = 'https://github.com/CHANG7MING'
const repositoryUrl = 'https://github.com/CHANG7MING/SevenEditor'
const npmUrl = 'https://www.npmjs.com/package/seven-editor'

const absoluteUrl = (routePath) => `${siteUrl}${routePath === '/' ? '/' : routePath}`

const softwareDescription = (lang) =>
  lang === 'zh'
    ? 'SevenEditor 是一个开源、框架无关、基于 Tiptap 的 Notion 风格富文本编辑器内核，支持斜杠命令、Markdown、代码、公式和 Mermaid 图表。'
    : 'SevenEditor is an open-source, framework-agnostic Notion-style rich text editor core built on Tiptap, with slash commands, Markdown, code, math and Mermaid diagrams.'

const keywords = (lang) =>
  lang === 'zh'
    ? 'SevenEditor, Tiptap, ProseMirror, 富文本编辑器, Notion 风格编辑器, Markdown, Mermaid, KaTeX, React, Vue'
    : 'SevenEditor, Tiptap, ProseMirror, rich text editor, Notion-style editor, Markdown, Mermaid, KaTeX, React, Vue'

const faqFor = (lang) =>
  lang === 'zh'
    ? [
        { q: 'SevenEditor 是什么？', a: 'SevenEditor 是一个开源、框架无关、Notion 风格的富文本编辑器内核，基于 Tiptap。它内置斜杠命令、浮动工具栏、块编辑、Markdown、表格、代码高亮、KaTeX 公式和 Mermaid 图表。' },
        { q: 'SevenEditor 能用于 React 或 Vue 吗？', a: '可以。编辑器内核与框架无关，React 和 Vue 适配器共用同一套类型化扩展。' },
      ]
    : [
        { q: 'What is SevenEditor?', a: 'SevenEditor is an open-source, framework-agnostic Notion-style rich text editor core built on Tiptap. It includes slash commands, floating toolbars, block editing, Markdown, tables, code highlighting, KaTeX math and Mermaid diagrams.' },
        { q: 'Can I use SevenEditor with React or Vue?', a: 'Yes. The core is framework-agnostic, and the React and Vue adapters use the same typed extension set.' },
      ]

const headFor = (route) => {
  const alternate = routes.find((item) => item.page === route.page && item.lang !== route.lang)
  const english = route.lang === 'en' ? route : alternate
  const chinese = route.lang === 'zh' ? route : alternate
  const canonical = absoluteUrl(route.path)
  const image = `${siteUrl}/og-image.png`
  const language = route.lang === 'zh' ? 'zh-CN' : 'en'
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        name: 'SevenEditor',
        url: `${siteUrl}/`,
        inLanguage: language,
        publisher: { '@id': `${siteUrl}/#organization` },
      },
      {
        '@type': 'Organization',
        '@id': `${siteUrl}/#organization`,
        name: 'SevenEditor',
        url: `${siteUrl}/`,
        logo: { '@type': 'ImageObject', url: image },
        sameAs: [repositoryUrl, npmUrl],
      },
      {
        '@type': 'Person',
        '@id': `${siteUrl}/#author`,
        name: 'CHANG7MING',
        url: authorUrl,
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${siteUrl}/#software`,
        name: 'SevenEditor',
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Web',
        url: `${siteUrl}/`,
        description: softwareDescription(route.lang),
        license: 'https://opensource.org/licenses/MIT',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        inLanguage: language,
        softwareVersion: '0.1.0',
        programmingLanguage: 'TypeScript',
        codeRepository: repositoryUrl,
        downloadUrl: npmUrl,
        author: { '@id': `${siteUrl}/#author` },
        publisher: { '@id': `${siteUrl}/#organization` },
      },
      {
        '@type': 'SoftwareSourceCode',
        '@id': `${siteUrl}/#source`,
        name: 'SevenEditor',
        description: softwareDescription(route.lang),
        codeRepository: repositoryUrl,
        programmingLanguage: 'TypeScript',
        license: 'https://opensource.org/licenses/MIT',
        author: { '@id': `${siteUrl}/#author` },
      },
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: route.title,
        description: route.description,
        inLanguage: language,
        isPartOf: { '@id': `${siteUrl}/#website` },
        about: { '@id': `${siteUrl}/#software` },
        breadcrumb: { '@id': `${canonical}#breadcrumb` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: route.lang === 'zh' ? '首页' : 'Home',
            item: `${siteUrl}/`,
          },
          ...(route.path === '/'
            ? []
            : [
                {
                  '@type': 'ListItem',
                  position: 2,
                  name:
                    route.page === 'docs'
                      ? route.lang === 'zh'
                        ? '文档'
                        : 'Documentation'
                      : 'Playground',
                  item: canonical,
                },
              ]),
        ],
      },
      ...(route.page === 'landing'
        ? [
            {
              '@type': 'FAQPage',
              '@id': `${siteUrl}/#faq`,
              mainEntity: faqFor(route.lang).map((item) => ({
                '@type': 'Question',
                name: item.q,
                acceptedAnswer: { '@type': 'Answer', text: item.a },
              })),
            },
          ]
        : []),
    ],
  }
  return `<title>${escapeHtml(route.title)}</title>
    <meta name="description" content="${escapeHtml(route.description)}" />
    <meta name="robots" content="index,follow" />
    <meta name="author" content="CHANG7MING" />
    <meta name="application-name" content="SevenEditor" />
    <meta name="keywords" content="${keywords(route.lang)}" />
    <meta name="license" content="MIT" />
    <link rel="author" href="${authorUrl}" />
    <link rel="license" href="https://opensource.org/licenses/MIT" />
    <link rel="sitemap" type="application/xml" href="${siteUrl}/sitemap.xml" />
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
    <meta property="og:image:alt" content="SevenEditor editor playground" />
    <meta property="og:locale" content="${route.lang === 'zh' ? 'zh_CN' : 'en_US'}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(route.title)}" />
    <meta name="twitter:description" content="${escapeHtml(route.description)}" />
    <meta name="twitter:image" content="${image}" />
    <meta name="twitter:image:alt" content="SevenEditor editor playground" />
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

## FAQ

- **What is SevenEditor?** SevenEditor is an open-source, framework-agnostic Notion-style rich text editor core built on Tiptap.
- **Can I use SevenEditor with React or Vue?** Yes. The core is framework-agnostic, and the React and Vue adapters use the same typed extension set.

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
- [npm package](https://www.npmjs.com/package/seven-editor)

## Notes

- Author: CHANG7MING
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

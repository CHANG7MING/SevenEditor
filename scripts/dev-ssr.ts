import { readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { Plugin } from 'vite'

interface RouteMeta {
  path: string
  lang: 'en' | 'zh'
  page: 'landing' | 'docs' | 'playground'
  title: string
  description: string
}

interface RouteData {
  siteUrl: string
  routes: RouteMeta[]
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

const absoluteUrl = (siteUrl: string, routePath: string) =>
  `${siteUrl}${routePath === '/' ? '/' : routePath}`

const authorUrl = 'https://github.com/CHANG7MING'
const repositoryUrl = 'https://github.com/CHANG7MING/SevenEditor'
const npmUrl = 'https://www.npmjs.com/package/seven-editor'

const softwareDescription = (lang: 'en' | 'zh') =>
  lang === 'zh'
    ? 'SevenEditor 是一个开源、框架无关、基于 Tiptap 的 Notion 风格富文本编辑器内核，支持斜杠命令、Markdown、代码、公式和 Mermaid 图表。'
    : 'SevenEditor is an open-source, framework-agnostic Notion-style rich text editor core built on Tiptap, with slash commands, Markdown, code, math and Mermaid diagrams.'

const keywords = (lang: 'en' | 'zh') =>
  lang === 'zh'
    ? 'SevenEditor, Tiptap, ProseMirror, 富文本编辑器, Notion 风格编辑器, Markdown, Mermaid, KaTeX, React, Vue'
    : 'SevenEditor, Tiptap, ProseMirror, rich text editor, Notion-style editor, Markdown, Mermaid, KaTeX, React, Vue'

const faqFor = (lang: 'en' | 'zh') =>
  lang === 'zh'
    ? [
        { q: 'SevenEditor 是什么？', a: 'SevenEditor 是一个开源、框架无关、Notion 风格的富文本编辑器内核，基于 Tiptap。它内置斜杠命令、浮动工具栏、块编辑、Markdown、表格、代码高亮、KaTeX 公式和 Mermaid 图表。' },
        { q: 'SevenEditor 能用于 React 或 Vue 吗？', a: '可以。编辑器内核与框架无关，React 和 Vue 适配器共用同一套类型化扩展。' },
      ]
    : [
        { q: 'What is SevenEditor?', a: 'SevenEditor is an open-source, framework-agnostic Notion-style rich text editor core built on Tiptap. It includes slash commands, floating toolbars, block editing, Markdown, tables, code highlighting, KaTeX math and Mermaid diagrams.' },
        { q: 'Can I use SevenEditor with React or Vue?', a: 'Yes. The core is framework-agnostic, and the React and Vue adapters use the same typed extension set.' },
      ]

const headFor = (route: RouteMeta, routeData: RouteData) => {
  const { routes, siteUrl } = routeData
  const alternate = routes.find((item) => item.page === route.page && item.lang !== route.lang)
  const english = route.lang === 'en' ? route : alternate
  const chinese = route.lang === 'zh' ? route : alternate
  const canonical = absoluteUrl(siteUrl, route.path)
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
    <link rel="alternate" hreflang="en" href="${absoluteUrl(siteUrl, english?.path ?? route.path)}" />
    <link rel="alternate" hreflang="zh-CN" href="${absoluteUrl(siteUrl, chinese?.path ?? route.path)}" />
    <link rel="alternate" hreflang="x-default" href="${absoluteUrl(siteUrl, english?.path ?? route.path)}" />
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

const crawlFiles = (routeData: RouteData) => {
  const { siteUrl, routes } = routeData
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${routes
  .map((route) => {
    const alternate = routes.find((item) => item.page === route.page && item.lang !== route.lang)
    const english = route.lang === 'en' ? route : alternate
    const chinese = route.lang === 'zh' ? route : alternate
    return `  <url>
    <loc>${absoluteUrl(siteUrl, route.path)}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${absoluteUrl(siteUrl, english?.path ?? route.path)}" />
    <xhtml:link rel="alternate" hreflang="zh-CN" href="${absoluteUrl(siteUrl, chinese?.path ?? route.path)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl(siteUrl, english?.path ?? route.path)}" />
    <changefreq>weekly</changefreq>
    <priority>${route.page === 'landing' ? '1.0' : '0.8'}</priority>
  </url>`
  })
  .join('\n')}
</urlset>
`
  return {
    '/robots.txt': {
      body: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      type: 'text/plain; charset=utf-8',
    },
    '/sitemap.xml': { body: sitemap, type: 'application/xml; charset=utf-8' },
    '/llms.txt': {
      body: `# SevenEditor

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
      type: 'text/plain; charset=utf-8',
    },
  }
}

/**
 * Render the site routes in Vite's dev server so the HTML source contains the
 * same content and metadata as the prerendered production site.
 */
export function devSsr(): Plugin {
  return {
    name: 'seven-dev-ssr',
    apply: 'serve',
    configureServer(server) {
      const routeData = JSON.parse(
        readFileSync(path.join(server.config.root, 'routes.json'), 'utf8'),
      ) as RouteData
      const base = server.config.base || '/'
      const files = crawlFiles(routeData)

      server.middlewares.use(async (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next()
        const url = req.url || '/'
        if (
          url.startsWith('/@') ||
          url.startsWith('/src/') ||
          url.startsWith('/node_modules/') ||
          url.startsWith('/assets/')
        ) {
          return next()
        }
        const pathname = url.split('?')[0]
        const trimmedBase = base === '/' ? '' : base.replace(/\/$/, '')
        let routePath = pathname
        if (trimmedBase && pathname.startsWith(trimmedBase)) {
          routePath = pathname.slice(trimmedBase.length) || '/'
          if (!routePath.startsWith('/')) routePath = `/${routePath}`
        }
        const file = files[routePath as keyof typeof files]
        if (file) {
          res.statusCode = 200
          res.setHeader('Content-Type', file.type)
          res.end(file.body)
          return
        }
        const route = routeData.routes.find((item) => item.path === routePath)
        if (!route) return next()

        try {
          const template = await readFile(path.join(server.config.root, 'index.html'), 'utf8')
          const { render } = await server.ssrLoadModule('/src/entry-server.tsx')
          const location =
            route.path === '/' ? base : `${base}${route.path.replace(/^\//, '')}`
          const body = render(location, base)
          const html = (
            await server.transformIndexHtml(
              url,
              template
                .replace(/<title>[\s\S]*?<\/title>/, '')
                .replace(/\s*<meta\s+name="description"[\s\S]*?\/>/, '')
                .replace(/href="\/favicon\.svg"/g, `href="${base}favicon.svg"`)
                .replace(
                  '<html lang="en">',
                  `<html lang="${route.lang === 'zh' ? 'zh-CN' : 'en'}">`,
                )
                .replace('</head>', `    ${headFor(route, routeData)}\n  </head>`)
                .replace('<div id="root"></div>', `<div id="root">${body}</div>`),
            )
          )
          res.statusCode = 200
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(html)
        } catch (error) {
          next(error)
        }
      })
    },
  }
}

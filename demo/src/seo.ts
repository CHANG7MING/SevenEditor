import { useEffect } from 'react'
import routeData from '../routes.json'
import { getCopy, type Lang } from './i18n'
import type { SitePage } from './paths'

interface RouteMeta {
  path: string
  lang: Lang
  page: SitePage
  title: string
  description: string
}

const routes = routeData.routes as RouteMeta[]
const siteUrl = routeData.siteUrl
const authorUrl = 'https://github.com/CHANG7MING'
const repositoryUrl = 'https://github.com/CHANG7MING/SevenEditor'
const npmUrl = 'https://www.npmjs.com/package/seven-editor'

const absoluteUrl = (path: string) => `${siteUrl}${path === '/' ? '/' : path}`

const softwareDescription = (lang: Lang) =>
  lang === 'zh'
    ? 'SevenEditor 是一个开源、框架无关、基于 Tiptap 的 Notion 风格富文本编辑器内核，支持斜杠命令、Markdown、代码、公式和 Mermaid 图表。'
    : 'SevenEditor is an open-source, framework-agnostic Notion-style rich text editor core built on Tiptap, with slash commands, Markdown, code, math and Mermaid diagrams.'

const keywords = (lang: Lang) =>
  lang === 'zh'
    ? 'SevenEditor, Tiptap, ProseMirror, 富文本编辑器, Notion 风格编辑器, Markdown, Mermaid, KaTeX, React, Vue'
    : 'SevenEditor, Tiptap, ProseMirror, rich text editor, Notion-style editor, Markdown, Mermaid, KaTeX, React, Vue'

const buildJsonLd = (meta: RouteMeta, language: string) => {
  const canonical = absoluteUrl(meta.path)
  const image = absoluteUrl('/og-image.png')
  const home = meta.lang === 'zh' ? '首页' : 'Home'
  const page =
    meta.page === 'docs'
      ? meta.lang === 'zh'
        ? '文档'
        : 'Documentation'
      : 'Playground'
  const breadcrumb = [
    { '@type': 'ListItem', position: 1, name: home, item: `${siteUrl}/` },
    ...(meta.path === '/'
      ? []
      : [{ '@type': 'ListItem', position: 2, name: page, item: canonical }]),
  ]
  const faq = meta.page === 'landing' ? getCopy(meta.lang).landing.specs.faq : []

  return {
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
        description: softwareDescription(meta.lang),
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
        description: softwareDescription(meta.lang),
        codeRepository: repositoryUrl,
        programmingLanguage: 'TypeScript',
        license: 'https://opensource.org/licenses/MIT',
        author: { '@id': `${siteUrl}/#author` },
      },
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: meta.title,
        description: meta.description,
        inLanguage: language,
        isPartOf: { '@id': `${siteUrl}/#website` },
        about: { '@id': `${siteUrl}/#software` },
        breadcrumb: { '@id': `${canonical}#breadcrumb` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: breadcrumb,
      },
      ...(faq.length > 0
        ? [
            {
              '@type': 'FAQPage',
              '@id': `${siteUrl}/#faq`,
              mainEntity: faq.map((item) => ({
                '@type': 'Question',
                name: item.q,
                acceptedAnswer: { '@type': 'Answer', text: item.a },
              })),
            },
          ]
        : []),
    ],
  }
}

const upsertMeta = (attribute: 'name' | 'property', key: string, content: string) => {
  let meta = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute(attribute, key)
    document.head.appendChild(meta)
  }
  meta.content = content
}

const upsertLink = (selector: string, attributes: Record<string, string>) => {
  let link = document.head.querySelector<HTMLLinkElement>(selector)
  if (!link) {
    link = document.createElement('link')
    document.head.appendChild(link)
  }
  for (const [key, value] of Object.entries(attributes)) link.setAttribute(key, value)
  return link
}

export function useSeo(page: SitePage, lang: Lang) {
  useEffect(() => {
    const meta = routes.find((route) => route.page === page && route.lang === lang)
    if (!meta) return
    const alternate = routes.find((route) => route.page === page && route.lang !== lang)
    const mode = lang === 'zh' ? 'zh-CN' : 'en'
    const canonical = absoluteUrl(meta.path)
    const image = absoluteUrl('/og-image.png')

    document.title = meta.title
    document.documentElement.lang = mode
    upsertMeta('name', 'description', meta.description)
    upsertMeta('property', 'og:type', 'website')
    upsertMeta('property', 'og:site_name', 'SevenEditor')
    upsertMeta('property', 'og:title', meta.title)
    upsertMeta('property', 'og:description', meta.description)
    upsertMeta('property', 'og:url', canonical)
    upsertMeta('property', 'og:image', image)
    upsertMeta('property', 'og:locale', lang === 'zh' ? 'zh_CN' : 'en_US')
    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'twitter:title', meta.title)
    upsertMeta('name', 'twitter:description', meta.description)
    upsertMeta('name', 'twitter:image', image)
    upsertMeta('name', 'twitter:image:alt', 'SevenEditor editor playground')
    upsertMeta('name', 'author', 'CHANG7MING')
    upsertMeta('name', 'application-name', 'SevenEditor')
    upsertMeta('name', 'keywords', keywords(meta.lang))
    upsertMeta('name', 'license', 'MIT')
    upsertMeta('property', 'og:image:alt', 'SevenEditor editor playground')
    upsertLink('link[rel="author"]', { rel: 'author', href: authorUrl })
    upsertLink('link[rel="license"]', {
      rel: 'license',
      href: 'https://opensource.org/licenses/MIT',
    })
    upsertLink('link[rel="canonical"]', { rel: 'canonical', href: canonical })
    const alternates: Array<{ selector: string; href: string; lang: string }> = [
      { selector: 'link[hreflang="en"]', href: absoluteUrl(alternate?.lang === 'en' ? alternate.path : meta.path), lang: 'en' },
      { selector: 'link[hreflang="zh-CN"]', href: absoluteUrl(alternate?.lang === 'zh' ? alternate.path : meta.path), lang: 'zh-CN' },
      { selector: 'link[hreflang="x-default"]', href: absoluteUrl(alternate?.lang === 'en' ? alternate.path : meta.path), lang: 'x-default' },
    ]
    for (const item of alternates) {
      const link = upsertLink(item.selector, { rel: 'alternate', hreflang: item.lang, href: item.href })
      link.setAttribute('href', item.href)
    }

    let script = document.getElementById('site-jsonld')
    if (!script) {
      script = document.createElement('script')
      script.id = 'site-jsonld'
      script.setAttribute('type', 'application/ld+json')
      document.head.appendChild(script)
    }
    script.textContent = JSON.stringify(buildJsonLd(meta, mode))
  }, [page, lang])
}

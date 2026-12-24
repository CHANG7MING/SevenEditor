import { useEffect } from 'react'
import routeData from '../routes.json'
import type { Lang } from './i18n'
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

const absoluteUrl = (path: string) => `${siteUrl}${path === '/' ? '/' : path}`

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
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          name: 'SevenEditor',
          url: `${siteUrl}/`,
          inLanguage: mode,
        },
        {
          '@type': 'SoftwareApplication',
          name: 'SevenEditor',
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'Web',
          url: `${siteUrl}/`,
          description: meta.description,
          license: 'https://opensource.org/licenses/MIT',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          inLanguage: mode,
        },
      ],
    })
  }, [page, lang])
}

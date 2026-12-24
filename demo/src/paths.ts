import type { Lang } from './i18n'

export type SitePage = 'landing' | 'docs' | 'playground'

export const pagePath = (lang: Lang, page: SitePage): string => {
  const segment = page === 'landing' ? '' : page
  if (lang === 'zh') return segment ? `/zh/${segment}/` : '/zh/'
  return segment ? `/${segment}/` : '/'
}

export const otherLang = (lang: Lang): Lang => (lang === 'en' ? 'zh' : 'en')

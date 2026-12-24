import { Link } from 'react-router-dom'
import { getCopy, type Lang } from '../i18n'
import { otherLang, pagePath, type SitePage } from '../paths'

interface LanguageSwitchProps {
  lang: Lang
  page: SitePage
  className?: string
}

export function LanguageSwitch({ lang, page, className = 'icon-button lang-switch' }: LanguageSwitchProps) {
  const copy = getCopy(lang)
  return (
    <Link className={className} to={pagePath(otherLang(lang), page)} aria-label={copy.common.languageAria}>
      {copy.common.languageLabel}
    </Link>
  )
}

import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { getCopy, type Lang } from '../i18n'
import { pagePath } from '../paths'
import { LanguageSwitch } from './LanguageSwitch'
import { ThemeToggle } from './ThemeToggle'

export function LandingNav({ lang }: { lang: Lang }) {
  const copy = getCopy(lang)
  return (
    <header
      className="landing-nav intro-fade"
      style={{ '--fade-delay': '1600ms' } as CSSProperties}
    >
      <Link className="landing-brand" to={pagePath(lang, 'landing')}>
        <span className="landing-brand__mark" aria-hidden="true">
          7
        </span>
        SevenEditor
      </Link>
      <nav className="landing-nav__links" aria-label={copy.landing.navAria}>
        <Link to={pagePath(lang, 'docs')}>{copy.common.docs}</Link>
        <Link to={pagePath(lang, 'playground')}>{copy.common.playground}</Link>
        <a href="https://github.com/CHANG7MING/SevenEditor" target="_blank" rel="noreferrer">
          {copy.common.github}
        </a>
        <a href="https://www.npmjs.com/package/seven-editor" target="_blank" rel="noreferrer">
          {copy.common.npm}
        </a>
      </nav>
      <div className="landing-nav__actions">
        <LanguageSwitch lang={lang} page="landing" className="landing-lang" />
        <ThemeToggle lang={lang} className="landing-icon-button" />
      </div>
    </header>
  )
}

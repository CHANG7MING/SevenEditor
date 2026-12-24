import { Link } from 'react-router-dom'
import { getCopy, type Lang } from '../i18n'
import { pagePath } from '../paths'
import { LanguageSwitch } from './LanguageSwitch'
import { ThemeToggle } from './ThemeToggle'

interface SiteNavProps {
  lang: Lang
  active: 'docs' | 'playground'
}

export function SiteNav({ lang, active }: SiteNavProps) {
  const copy = getCopy(lang)
  return (
    <header className="site-nav">
      <div className="site-nav__inner">
        <Link className="brand" to={pagePath(lang, 'landing')}>
          <span className="brand__mark" aria-hidden="true">
            7
          </span>
          SevenEditor
        </Link>
        <nav className="nav-links" aria-label={copy.common.primaryNav}>
          <Link className={`nav-link${active === 'docs' ? ' is-active' : ''}`} to={pagePath(lang, 'docs')}>
            {copy.common.docs}
          </Link>
          <Link
            className={`nav-link${active === 'playground' ? ' is-active' : ''}`}
            to={pagePath(lang, 'playground')}
          >
            {copy.common.playground}
          </Link>
          <a className="nav-link" href="https://github.com/CHANG7MING/SevenEditor" target="_blank" rel="noreferrer">
            {copy.common.github}
          </a>
          <a className="nav-link" href="https://www.npmjs.com/package/seven-editor" target="_blank" rel="noreferrer">
            {copy.common.npm}
          </a>
        </nav>
        <div className="nav-actions">
          <LanguageSwitch lang={lang} page={active} />
          <ThemeToggle lang={lang} />
        </div>
      </div>
    </header>
  )
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bold,
  Code as CodeIcon,
  FileText,
  GripVertical,
  Image as ImageIcon,
  Menu,
  SlidersHorizontal,
  Table as TableIcon,
  Type,
  type LucideIcon,
} from 'lucide-react'
import { getCopy, type Lang } from '../i18n'
import { pagePath } from '../paths'
import { useSeo } from '../seo'
import { SiteNav } from '../components/SiteNav'
import { CodeBlock } from '../components/CodeBlock'
import { RichText } from '../components/RichText'

const icons: Record<string, LucideIcon> = {
  block: GripVertical,
  bold: Bold,
  image: ImageIcon,
  code: CodeIcon,
  file: FileText,
  menu: Menu,
  sliders: SlidersHorizontal,
  table: TableIcon,
  type: Type,
}

const snippets = {
  install: 'npm install seven-editor',
  quickStart: `import { createSevenEditor, createSevenToolbar } from 'seven-editor'
import 'seven-editor/style.css'
import 'seven-editor/katex.css' // when math is enabled (default)

const editor = createSevenEditor({
  element: document.querySelector('#editor')!,
  content: '<h1>Hello</h1><p>Type / to insert blocks.</p>',
  placeholder: 'Type "/" to insert blocks…',
})

createSevenToolbar(editor, document.querySelector('#toolbar')!)`,
  concepts: `import { createSevenEditorExtensions } from 'seven-editor'
import { useEditor } from '@tiptap/react'

const editor = useEditor({
  extensions: createSevenEditorExtensions({
    placeholder: 'Start writing…',
  }),
  content: '<p>Hello</p>',
})`,
  customize: `import {
  createSevenEditor,
  createDefaultFloatingToolbarItems,
  createDefaultSlashItems,
} from 'seven-editor'

const editor = createSevenEditor({
  element,
  slashMenu: {
    items: createDefaultSlashItems({ includeMath: true }),
    requestImageUrl: () => pickOrUploadImage(),
  },
  floatingToolbar: {
    items: [
      ...createDefaultFloatingToolbarItems(),
      {
        title: 'Heading 2',
        icon: 'H2',
        command: (editor) => editor.chain().focus().setHeading({ level: 2 }).run(),
      },
    ],
  },
  blockControls: {
    drag: true,
    actions: ({ defaultItems }) => defaultItems.filter((item) => item.id !== 'delete'),
  },
})`,
}

export function DocsPage({ lang }: { lang: Lang }) {
  const copy = getCopy(lang)
  const base = import.meta.env.BASE_URL
  const [activeId, setActiveId] = useState('overview')
  const labels = copy.common
  const docs = copy.docs

  useSeo('docs', lang)

  useEffect(() => {
    const ids = docs.sidebar.flatMap((group) => group.links.map((link) => link.id))
    const headings = ids
      .map((id) => document.getElementById(id))
      .filter((heading): heading is HTMLElement => Boolean(heading))
    if (!('IntersectionObserver' in window) || headings.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (visible) setActiveId(visible.target.id)
      },
      { rootMargin: '0px 0px -70% 0px', threshold: 0 },
    )
    headings.forEach((heading) => observer.observe(heading))
    return () => observer.disconnect()
  }, [lang])

  return (
    <>
      <SiteNav lang={lang} active="docs" />

      <div className="docs-shell">
        <aside className="docs-sidebar">
          <nav className="docs-nav" aria-label={copy.common.docsSidebar}>
            {docs.sidebar.map((group) => (
              <div className="docs-nav__group" key={group.title}>
                <div className="docs-nav__title">{group.title}</div>
                {group.links.map((link) => (
                  <a
                    key={link.id}
                    className={`docs-nav__link${activeId === link.id ? ' is-active' : ''}`}
                    href={`#${link.id}`}
                    onClick={() => setActiveId(link.id)}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            ))}
            <div className="docs-nav__group">
              <div className="docs-nav__title">{docs.community}</div>
              <a className="docs-nav__link" href="https://github.com/CHANG7MING/SevenEditor" target="_blank" rel="noreferrer">
                {copy.common.github} ↗
              </a>
              <a className="docs-nav__link" href="https://www.npmjs.com/package/seven-editor" target="_blank" rel="noreferrer">
                {copy.common.npm} ↗
              </a>
            </div>
          </nav>
        </aside>

        <main className="docs-main">
          <section id="overview" className="hero">
            <div className="badge-row">
              {docs.badges.map((badge, index) => (
                <span key={badge} className={`badge${index === 0 ? ' badge--accent' : ''}`}>
                  {badge}
                </span>
              ))}
            </div>
            <h1 className="doc-title">{docs.title}</h1>
            <p className="doc-lead">{docs.lead}</p>
            <div className="button-row">
              <Link className="button button--primary" to={pagePath(lang, 'playground')}>
                {docs.openPlayground}
              </Link>
              <a className="button button--secondary" href="#quick-start">
                {docs.quickStartButton}
              </a>
            </div>
          </section>

          <section id="quick-start">
            <h2>{docs.quickStart.title}</h2>
            <p>{docs.quickStart.copy}</p>
            <CodeBlock
              code={snippets.install}
              language="bash"
              copyLabel={labels.copy}
              copiedLabel={labels.copied}
              fallbackLabel={labels.copyFallback}
            />
            <CodeBlock
              code={snippets.quickStart}
              language="typescript"
              copyLabel={labels.copy}
              copiedLabel={labels.copied}
              fallbackLabel={labels.copyFallback}
            />
            <div className="callout">
              <RichText text={docs.quickStart.callout} />
            </div>
          </section>

          <section id="features">
            <h2>{docs.features.title}</h2>
            <p>{docs.features.copy}</p>
            <div className="feature-grid">
              {docs.features.cards.map((card) => {
                const Icon = icons[card.icon]
                return (
                  <article className="feature-card" key={card.title}>
                    <span className="feature-card__icon">
                      {Icon ? <Icon size={20} /> : null}
                    </span>
                    <h3>{card.title}</h3>
                    <p><RichText text={card.description} /></p>
                  </article>
                )
              })}
            </div>
          </section>

          <section id="playground">
            <h2>{docs.playground.title}</h2>
            <p>
              {docs.playground.before}
              <Link to={pagePath(lang, 'playground')}>{docs.playground.link}</Link>
              {docs.playground.after}
            </p>
            <Link className="screenshot" to={pagePath(lang, 'playground')}>
              <img src={`${base}playground-preview.png`} alt={docs.playground.imageAlt} />
            </Link>
          </section>

          <section id="concepts">
            <h2>{docs.concepts.title}</h2>
            <p><RichText text={docs.concepts.copy} /></p>
            <CodeBlock
              code={snippets.concepts}
              language="typescript"
              copyLabel={labels.copy}
              copiedLabel={labels.copied}
              fallbackLabel={labels.copyFallback}
            />
            <div className="callout">
              <RichText text={docs.concepts.callout} />
            </div>
          </section>

          <section id="customize">
            <h2>{docs.customize.title}</h2>
            <p><RichText text={docs.customize.copy} /></p>
            <CodeBlock
              code={snippets.customize}
              language="typescript"
              copyLabel={labels.copy}
              copiedLabel={labels.copied}
              fallbackLabel={labels.copyFallback}
            />
            <p><RichText text={docs.customize.after} /></p>
          </section>

          <section id="content">
            <h2>{docs.content.title}</h2>
            <p>{docs.content.p1}</p>
            <p><RichText text={docs.content.p2} /></p>
            <div className="callout">
              <RichText text={docs.content.callout} />
            </div>
          </section>

          <section id="fonts">
            <h2>{docs.fonts.title}</h2>
            <p><RichText text={docs.fonts.p1} /></p>
            <p>{docs.fonts.p2}</p>
          </section>

          <section id="api">
            <h2>{docs.api.title}</h2>
            <p><RichText text={docs.api.copy} /></p>
            <div className="table-wrap">
              <table className="api-table">
                <thead>
                  <tr>
                    {docs.api.headings.map((heading) => (
                      <th key={heading}>{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {docs.api.rows.map((row) => (
                    <tr key={row.option}>
                      <td>{row.option}</td>
                      <td>{row.type}</td>
                      <td>{row.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section id="adapters">
            <h2>{docs.adapters.title}</h2>
            <p><RichText text={docs.adapters.copy} /></p>
          </section>

          <section id="platforms">
            <h2>{docs.platforms.title}</h2>
            <p>{docs.platforms.copy}</p>
            <ul>
              {docs.platforms.items.map((item) => (
                <li key={item.strong}>
                  <strong>{item.strong}</strong>
                  <RichText text={item.text} />
                </li>
              ))}
            </ul>
            <p>{docs.platforms.limits}</p>
            <p><RichText text={docs.platforms.bridge} /></p>
          </section>

          <section id="publishing">
            <h2>{docs.publishing.title}</h2>
            <p><RichText text={docs.publishing.copy} /></p>
          </section>
        </main>
      </div>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <span>{copy.common.footerLicensed}</span>
          <span>
            <Link to={pagePath(lang, 'playground')}>{copy.common.playground}</Link>
            {' · '}
            <a href="https://github.com/CHANG7MING/SevenEditor" target="_blank" rel="noreferrer">
              {copy.common.github}
            </a>
            {' · '}
            <a href="https://www.npmjs.com/package/seven-editor" target="_blank" rel="noreferrer">
              {copy.common.npm}
            </a>
          </span>
        </div>
      </footer>
    </>
  )
}

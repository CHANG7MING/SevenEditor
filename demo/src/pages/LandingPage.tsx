import { useEffect, useRef, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { getCopy, type Lang } from '../i18n'
import { pagePath } from '../paths'
import { useSeo } from '../seo'
import { setupLanding } from '../landing/setupLanding'
import { LandingNav } from '../components/LandingNav'

const fade = (delay: number): CSSProperties =>
  ({ '--fade-delay': `${delay}ms` }) as CSSProperties

const Arrow = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M2 8h11M9 4l4 4-4 4"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export function LandingPage({ lang }: { lang: Lang }) {
  const copy = getCopy(lang)
  const rootRef = useRef<HTMLDivElement>(null)
  const base = import.meta.env.BASE_URL

  useSeo('landing', lang)
  useEffect(() => {
    if (!rootRef.current) return
    return setupLanding(rootRef.current)
  }, [])

  return (
    <div className="landing-page" ref={rootRef} lang={lang === 'zh' ? 'zh-CN' : 'en'}>
      <div id="stage">
        <LandingNav lang={lang} />

        <main id="track">
          <section className="section hero" id="s0" aria-label={copy.landing.sectionLabels[0]}>
            <div className="hero-copy intro-fade" style={fade(2200)}>
              <div className="eyebrow">{copy.landing.hero.eyebrow}</div>
              <h1>{copy.landing.hero.title}</h1>
              <p>{copy.landing.hero.copy}</p>
              <div className="actions">
                <Link className="outline-button" to={pagePath(lang, 'playground')}>
                  {copy.landing.hero.playground}
                  <Arrow />
                </Link>
                <Link className="text-link" to={pagePath(lang, 'docs')}>
                  {copy.landing.hero.docs}
                </Link>
              </div>
            </div>

            <div className="hero-cards" aria-hidden="true">
              <div className="hang-card hang-card--cream" data-drop="0">
                <div className="hang-card__inner">
                  <div className="card-kicker">{copy.landing.hero.menu.kicker}</div>
                  <div className="menu-row"><span className="menu-icon">H</span>{copy.landing.hero.menu.heading}</div>
                  <div className="menu-row"><span className="menu-icon">T</span>{copy.landing.hero.menu.table}</div>
                  <div className="menu-row"><span className="menu-icon">∑</span>{copy.landing.hero.menu.math}</div>
                  <div className="menu-row"><span className="menu-icon">M</span>{copy.landing.hero.menu.mermaid}</div>
                </div>
              </div>
              <div className="hang-card hang-card--cocoa" data-drop="1">
                <div className="hang-card__inner">
                  <div className="card-kicker">{copy.landing.hero.math.kicker}</div>
                  <div className="math-glyph">E = mc²</div>
                  <div className="card-caption">{copy.landing.hero.math.caption}</div>
                </div>
              </div>
              <div className="hang-card hang-card--coral" data-drop="2">
                <div className="hang-card__inner">
                  <div className="card-kicker">{copy.landing.hero.mermaid.kicker}</div>
                  <div className="flow">
                    <span className="flow-node">{copy.landing.hero.mermaid.write}</span>
                    <span className="flow-line" />
                    <span className="flow-node">{copy.landing.hero.mermaid.preview}</span>
                    <span className="flow-line" />
                    <span className="flow-node">{copy.landing.hero.mermaid.publish}</span>
                  </div>
                </div>
              </div>
              <div className="hang-card hang-card--apricot" data-drop="3">
                <div className="hang-card__inner">
                  <div className="card-kicker">{copy.landing.hero.code.kicker}</div>
                  <div className="code-lines">
                    <span className="tok-keyword">const</span>
                    {' editor =\n  '}
                    <span className="tok-fn">createSevenEditor</span>
                    {'({\n    element,\n  })'}
                  </div>
                </div>
              </div>
            </div>

            <div className="giant giant--hero" data-giant="seven">
              <span className="giant__ghost">{copy.landing.hero.giant}</span>
            </div>
            <div className="hero-meta intro-fade" style={fade(2200)}>
              <sup>v</sup>{copy.landing.hero.meta}
              <span> · {copy.landing.hero.by} </span>
              <a href="https://github.com/CHANG7MING" target="_blank" rel="author noreferrer">
                CHANG7MING
              </a>
            </div>
          </section>

          <section className="section features" id="s1" aria-label={copy.landing.sectionLabels[1]}>
            <div className="features-copy" data-enter>
              <div className="eyebrow">{copy.landing.features.eyebrow}</div>
              <h2>{copy.landing.features.title}</h2>
              <p>{copy.landing.features.p1}</p>
              <p>{copy.landing.features.p2}</p>
              <div className="actions">
                <Link className="outline-button" to={pagePath(lang, 'docs')}>
                  {copy.landing.features.button}
                  <Arrow />
                </Link>
              </div>
            </div>

            <div className="features-visual" data-enter>
              <div className="blur-blob blur-blob--apricot" />
              <div className="blur-blob blur-blob--cocoa" />
              <div className="feature-shot">
                <img src={`${base}playground-preview.png`} alt={copy.landing.features.imageAlt} />
              </div>
            </div>

            <div className="giant giant--features" data-giant="features">
              <span className="giant__ghost">{copy.landing.features.giant}</span>
            </div>
          </section>

          <section className="section specs" id="s2" aria-label={copy.landing.sectionLabels[2]}>
            <div className="specs-copy" data-enter>
              <div className="eyebrow">{copy.landing.specs.eyebrow}</div>
              <h2>{copy.landing.specs.title}</h2>
              <p>{copy.landing.specs.copy}</p>
              <div className="actions">
                <Link className="outline-button" to={pagePath(lang, 'playground')}>
                  {copy.landing.specs.button}
                  <Arrow />
                </Link>
              </div>
              <div className="specs-faq">
                {copy.landing.specs.faq.map((item) => (
                  <div className="specs-faq__item" key={item.q}>
                    <h3>{item.q}</h3>
                    <p>{item.a}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="specs-visual" data-enter>
              <div className="explode-card explode-doc">
                <div className="fake-toolbar"><i /><i /><i /></div>
                <div className="fake-title">SevenEditor</div>
                <div className="fake-line wide" />
                <div className="fake-line mid" />
                <div className="fake-line wide" />
                <div className="fake-line short" />
              </div>
              <div className="explode-card explode-menu">
                <div className="card-kicker">{copy.landing.specs.blocks}</div>
                <div className="menu-row"><span className="menu-icon">/</span>{copy.landing.specs.heading}</div>
                <div className="menu-row"><span className="menu-icon">▦</span>{copy.landing.specs.table}</div>
                <div className="menu-row"><span className="menu-icon">∑</span>{copy.landing.specs.math}</div>
              </div>
              <div className="explode-card explode-math">
                <div className="card-kicker">KaTeX</div>
                <div className="expr">E = mc²</div>
              </div>
              <div className="explode-card explode-code">
                <div className="card-kicker">{copy.landing.specs.codeKicker}</div>
                <div className="code-lines">
                  <span className="tok-keyword">export</span>
                  {' '}
                  <span className="tok-keyword">const</span>
                  {' core = {\n  '}
                  <span className="tok-string">math</span>
                  {': '}
                  <span className="tok-keyword">true</span>
                  {',\n  '}
                  <span className="tok-string">mermaid</span>
                  {': '}
                  <span className="tok-keyword">true</span>
                  {',\n}'}
                </div>
              </div>
            </div>

            <div className="specs-list">
              {copy.landing.specs.list.map((spec) => (
                <div className="spec" key={spec.label}>
                  <strong>{spec.label}</strong>
                  {spec.value}
                </div>
              ))}
            </div>
          </section>

          <section className="section open" id="s3" aria-label={copy.landing.sectionLabels[3]}>
            <div className="open-copy" data-enter>
              <div className="eyebrow">{copy.landing.open.eyebrow}</div>
              <h2>{copy.landing.open.title}</h2>
              <p>{copy.landing.open.copy}</p>
              <div className="actions">
                <Link className="outline-button" to={pagePath(lang, 'playground')}>
                  {copy.landing.open.playground}
                  <Arrow />
                </Link>
                <Link className="text-link" to={pagePath(lang, 'docs')}>
                  {copy.landing.open.quickStart}
                </Link>
              </div>
              <code className="open-install">{copy.landing.open.install}</code>
            </div>

            <div className="line-art line-art--doc" aria-hidden="true">
              <svg viewBox="0 0 306 300" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <g vectorEffect="non-scaling-stroke">
                  <path d="M150 0v34M156 0v34" />
                  <rect x="54" y="34" width="198" height="246" rx="16" />
                  <path d="M82 88h142M82 116h104M82 144h144M82 172h88M82 236h66" />
                  <rect x="80" y="132" width="90" height="24" rx="12" />
                  <path d="M234 86v30M234 86l-11 11M234 86l11 11" />
                </g>
              </svg>
            </div>

            <div className="line-art line-art--toolbar" aria-hidden="true">
              <svg viewBox="0 0 306 300" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <g vectorEffect="non-scaling-stroke">
                  <path d="M150 0v64M156 0v64" />
                  <rect x="24" y="64" width="258" height="84" rx="42" />
                  <circle cx="82" cy="106" r="14" />
                  <path d="M116 94h108M116 118h72" />
                  <circle cx="238" cy="106" r="9" />
                </g>
              </svg>
            </div>

            <div className="giant giant--open" data-giant="open">
              <span className="giant__ghost">{copy.landing.open.giant}</span>
            </div>
          </section>
          <section className="landing-more" aria-labelledby="more-title">
            <div className="landing-more__heading">
              <div className="eyebrow">{lang === 'zh' ? '为真实写作而设计' : 'Made for real writing'}</div>
              <h2 id="more-title">{lang === 'zh' ? '从想法到完整内容' : 'From an idea to a complete document'}</h2>
              <p>{lang === 'zh' ? '用熟悉的操作组织内容，再通过可扩展的编辑器核心接入你的产品。' : 'Organize content with familiar interactions, then bring the extensible editor core into your product.'}</p>
            </div>
            <div className="landing-more__grid">
              {(lang === 'zh' ? [
                ['01 / 写作', '让内容保持流动', '使用斜杠命令、块拖拽、任务列表和表格，快速整理思路。'],
                ['02 / 表达', '让复杂内容更清晰', '代码高亮、Mermaid 图表和数学公式，让技术内容也能自然呈现。'],
                ['03 / 集成', '适配你的工作流', '读取 HTML、JSON 或 Markdown，自定义工具栏和菜单，并通过 WebView 接入移动应用。'],
              ] : [
                ['01 / WRITE', 'Keep ideas moving', 'Organize thoughts with slash commands, draggable blocks, task lists and tables.'],
                ['02 / EXPRESS', 'Make complex ideas clear', 'Bring technical content to life with highlighted code, Mermaid diagrams and math.'],
                ['03 / BUILD', 'Fit your workflow', 'Work with HTML, JSON or Markdown, customize menus and toolbars, and integrate mobile apps through a WebView.'],
              ]).map(([label, title, description]) => <article key={label}><span>{label}</span><h3>{title}</h3><p>{description}</p></article>)}
            </div>
            <div className="landing-more__footer">
              <p>{lang === 'zh' ? '准备好开始了吗？' : 'Ready to get started?'}</p>
              <Link className="outline-button" to={pagePath(lang, 'docs')}>{lang === 'zh' ? '查看接入文档' : 'Explore the docs'} <Arrow /></Link>
            </div>
          </section>
        </main>

        <div className="section-dots" role="group" aria-label={copy.landing.dotsAria}>
          {copy.landing.dotsLabels.map((label, index) => (
            <button
              key={label}
              className={`section-dot${index === 0 ? ' is-active' : ''}`}
              type="button"
              aria-label={label}
              aria-current={index === 0 ? 'true' : undefined}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

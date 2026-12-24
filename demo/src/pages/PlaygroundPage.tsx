import { useEffect, useRef, useState } from 'react'
import type { Editor } from '../../../src'
import type { InspectorTimings } from '../inspector/buildTelemetry'
import { SevenInspector } from '../inspector/SevenInspector'
import { getCopy, type Lang } from '../i18n'
import { useSeo } from '../seo'
import { useTheme } from '../theme'
import { SiteNav } from '../components/SiteNav'

export function PlaygroundPage({ lang }: { lang: Lang }) {
  const copy = getCopy(lang)
  const { theme } = useTheme()
  const rootRef = useRef<HTMLElement>(null)
  const [editorInfo, setEditorInfo] = useState<{
    editor: Editor
    timings: InspectorTimings
  } | null>(null)
  const labels = copy.common
  const pg = copy.playground

  useSeo('playground', lang)

  useEffect(() => {
    document.body.classList.add('playground-page')
    return () => document.body.classList.remove('playground-page')
  }, [])

  useEffect(() => {
    const editor = rootRef.current?.querySelector<HTMLElement>('#editor')
    if (editor) editor.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    let cancelled = false
    let cleanup: (() => void) | undefined
    void import('../playground/setupPlayground')
      .then(({ setupPlayground }) => {
        if (cancelled) return
        cleanup = setupPlayground(root, lang, { onEditorReady: setEditorInfo })
      })
      .catch((error) => console.error(error))
    return () => {
      cancelled = true
      cleanup?.()
    }
  }, [lang])

  return (
    <>
      <SiteNav lang={lang} active="playground" />
      <main className="playground-shell" ref={rootRef}>
        <div className="playground-layout">
          <section className="editor-card" aria-label={pg.editorAria}>
            <div className="editor-card__header">
              <div className="editor-card__title">
                <span className="status-dot" aria-hidden="true" />
                {pg.title}
                <span className="badge">v0.1.0</span>
              </div>
              <div className="editor-card__actions">
                <label className="switch">
                  <input type="checkbox" id="readonly-toggle" />
                  {pg.readOnly}
                </label>
                <button className="button button--ghost" type="button" id="reset-button">
                  {pg.reset}
                </button>
              </div>
            </div>
            <div id="toolbar" />
            <div className="editor-card__body">
              <div id="editor" />
            </div>
            <div className="editor-card__footer">
              <span id="status">{pg.statusReady}</span>
              <span id="count">{pg.characterCount(0)}</span>
            </div>
          </section>

          <aside className="inspector" aria-label={pg.sourceInspectorAria}>
            <div className="inspector__header">
              <div className="inspector__tabs" role="tablist" aria-label={pg.sourceFormatAria}>
                <button className="tab is-active" type="button" role="tab" aria-selected="true" data-source-mode="markdown">
                  Markdown
                </button>
                <button className="tab" type="button" role="tab" aria-selected="false" data-source-mode="html">
                  HTML
                </button>
                <button className="tab" type="button" role="tab" aria-selected="false" data-source-mode="json">
                  JSON
                </button>
                <button className="tab" type="button" role="tab" aria-selected="false" data-source-mode="inspector">
                  {pg.inspector.title}
                </button>
              </div>
              <button className="button button--ghost" type="button" id="copy-source">
                {labels.copy}
              </button>
            </div>
            <div className="inspector__meta">
              <div>
                <span className="metric-label">{pg.metricsCharacters}</span>
                <strong id="metric-chars">0</strong>
              </div>
              <div>
                <span className="metric-label">{pg.metricsBlocks}</span>
                <strong id="metric-blocks">0</strong>
              </div>
              <div>
                <span className="metric-label">{pg.metricsMode}</span>
                <strong id="metric-mode">Markdown</strong>
              </div>
            </div>
            <div className="inspector__body">
              <textarea
                id="source-textarea"
                className="source-editor"
                spellCheck={false}
                aria-label={pg.sourceTextareaAria}
              />
              <pre id="source-output" className="source-output" hidden />
              <div id="inspector-panel" className="inspector-panel" hidden>
                {editorInfo && (
                  <SevenInspector editor={editorInfo.editor} timings={editorInfo.timings} lang={lang} />
                )}
              </div>
            </div>
            <div className="inspector__footer">
              <span id="source-status">{pg.sourceStatusEditable}</span>
            </div>
          </aside>
        </div>
      </main>
    </>
  )
}

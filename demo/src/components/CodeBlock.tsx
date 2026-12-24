import { useEffect, useRef, useState } from 'react'
import hljs from 'highlight.js/lib/common'

interface CodeBlockProps {
  code: string
  language: string
  copyLabel: string
  copiedLabel: string
  fallbackLabel: string
}

export function CodeBlock({
  code,
  language,
  copyLabel,
  copiedLabel,
  fallbackLabel,
}: CodeBlockProps) {
  const [html, setHtml] = useState<string | null>(null)
  const [buttonLabel, setButtonLabel] = useState(copyLabel)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    try {
      setHtml(hljs.highlight(code, { language }).value)
    } catch {
      setHtml(null)
    }
  }, [code, language])

  useEffect(() => {
    setButtonLabel(copyLabel)
  }, [copyLabel])

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    },
    [],
  )

  const flash = (label: string) => {
    setButtonLabel(label)
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setButtonLabel(copyLabel)
      timer.current = null
    }, 1500)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      flash(copiedLabel)
    } catch {
      flash(fallbackLabel)
    }
  }

  return (
    <div className="code-block">
      <div className="code-block__top">
        <span>{language}</span>
        <button className="code-copy" type="button" onClick={copy}>
          {buttonLabel}
        </button>
      </div>
      <pre>
        {html === null ? (
          <code className={`language-${language}`}>{code}</code>
        ) : (
          <code
            className={`language-${language}`}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}
      </pre>
    </div>
  )
}

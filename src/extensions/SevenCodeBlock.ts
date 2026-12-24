import type { NodeViewRendererProps } from '@tiptap/core'
import type { ViewMutationRecord } from '@tiptap/pm/view'
import { CodeBlockLowlight } from '@tiptap/extension-code-block-lowlight'
import { Check, Code as CodeIcon, Copy, Eye, createElement } from 'lucide'
import { CODE_LANGUAGES, lowlight } from './lowlight'
import { getSevenEditorLocale } from './SevenLocale'
import { t } from '../i18n'

const languageLabels: Record<string, string> = {
  plaintext: 'Plain text',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  html: 'HTML',
  xml: 'HTML / XML',
  css: 'CSS',
  scss: 'SCSS',
  less: 'Less',
  json: 'JSON',
  bash: 'Bash',
  shell: 'Shell',
  python: 'Python',
  'python-repl': 'Python REPL',
  java: 'Java',
  c: 'C',
  cpp: 'C++',
  csharp: 'C#',
  go: 'Go',
  rust: 'Rust',
  ruby: 'Ruby',
  php: 'PHP',
  sql: 'SQL',
  yaml: 'YAML',
  markdown: 'Markdown',
  mermaid: 'Mermaid',
  diff: 'Diff',
  swift: 'Swift',
  kotlin: 'Kotlin',
  lua: 'Lua',
  r: 'R',
  perl: 'Perl',
  objectivec: 'Objective-C',
  makefile: 'Makefile',
  ini: 'INI',
  graphql: 'GraphQL',
  vbnet: 'VB.NET',
  wasm: 'WebAssembly',
  'php-template': 'PHP Template',
  nginx: 'Nginx',
  dockerfile: 'Dockerfile',
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const fallbackCopy = (text: string) => {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  const ok = document.execCommand('copy')
  textarea.remove()
  return ok
}

let mermaidPromise: Promise<any> | null = null

const getMermaid = () => {
  if (!mermaidPromise) {
    mermaidPromise = import('mermaid').then((module) => {
      const mermaid = (module as any).default ?? module
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        suppressErrorRendering: true,
      })
      return mermaid
    })
  }
  return mermaidPromise
}

const languageLabel = (language: string) => languageLabels[language] ?? language

const createIcon = (node: any) => createElement(node, { width: 14, height: 14 })

const createCodeBlockNodeView = ({
  node,
  editor,
  getPos,
}: NodeViewRendererProps) => {
  const locale = getSevenEditorLocale(editor)
  let currentNode = node
  let showPreview = node.attrs.language === 'mermaid'
  let renderTimer: number | null = null
  let renderToken = 0

  const dom = document.createElement('div')
  dom.className = 'seven-code-block'

  const header = document.createElement('div')
  header.className = 'seven-code-block__header'
  header.contentEditable = 'false'

  const select = document.createElement('select')
  select.className = 'seven-code-block__language'
  select.setAttribute('aria-label', t(locale, 'Code language'))
  const languages = ['mermaid', ...CODE_LANGUAGES.filter((language) => language !== 'mermaid')]
  for (const language of languages) {
    const option = document.createElement('option')
    option.value = language
    option.textContent = t(locale, languageLabel(language))
    select.appendChild(option)
  }

  const actions = document.createElement('div')
  actions.className = 'seven-code-block__actions'

  const toggleButton = document.createElement('button')
  toggleButton.type = 'button'
  toggleButton.className = 'seven-code-block__action'
  toggleButton.addEventListener('click', (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (currentNode.attrs.language !== 'mermaid') return
    showPreview = !showPreview
    applyMode()
  })

  const copyButton = document.createElement('button')
  copyButton.type = 'button'
  copyButton.className = 'seven-code-block__action'
  copyButton.title = t(locale, 'Copy code')
  copyButton.setAttribute('aria-label', copyButton.title)
  copyButton.appendChild(createIcon(Copy))
  let copyResetTimer: number | null = null
  copyButton.addEventListener('click', (event) => {
    event.preventDefault()
    event.stopPropagation()
    const code = currentNode.textContent
    const write = navigator.clipboard?.writeText
      ? navigator.clipboard.writeText(code)
      : Promise.reject(new Error('Clipboard API unavailable'))
    write
      .then(() => true)
      .catch(() => fallbackCopy(code))
      .then((ok) => {
        if (!ok) return
        if (copyResetTimer !== null) window.clearTimeout(copyResetTimer)
        copyButton.replaceChildren(createIcon(Check))
        copyButton.classList.add('is-copied')
        copyResetTimer = window.setTimeout(() => {
          copyResetTimer = null
          copyButton.replaceChildren(createIcon(Copy))
          copyButton.classList.remove('is-copied')
        }, 1500)
      })
      .catch(() => undefined)
  })

  actions.appendChild(toggleButton)
  actions.appendChild(copyButton)
  header.appendChild(select)
  header.appendChild(actions)

  const body = document.createElement('div')
  body.className = 'seven-code-block__body'

  const pre = document.createElement('pre')
  const code = document.createElement('code')
  pre.appendChild(code)

  const preview = document.createElement('div')
  preview.className = 'seven-code-block__preview'
  preview.hidden = true

  body.appendChild(pre)
  body.appendChild(preview)
  dom.appendChild(header)
  dom.appendChild(body)

  const renderPreview = async (token: number) => {
    if (token !== renderToken) return
    const source = currentNode.textContent
    if (!source.trim()) {
      preview.innerHTML = `<div class="seven-code-block__hint">${t(locale, 'Enter Mermaid code to preview')}</div>`
      return
    }
    try {
      const mermaid = await getMermaid()
      const id = `seven-mermaid-${Date.now()}-${Math.random().toString(36).slice(2)}`
      const result = await mermaid.render(id, source)
      if (token !== renderToken) return
      preview.innerHTML = result.svg
    } catch (error) {
      if (token !== renderToken) return
      const message = error instanceof Error ? error.message : t(locale, 'Invalid Mermaid diagram')
      preview.innerHTML = `<div class="seven-code-block__error">${escapeHtml(message)}</div>`
    }
  }

  const applyMode = () => {
    const language = currentNode.attrs.language || 'plaintext'
    if (!Array.from(select.options).some((option) => option.value === language)) {
      const option = document.createElement('option')
      option.value = language
      option.textContent = t(locale, languageLabel(language))
      select.appendChild(option)
    }
    select.value = language
    const codeClass = currentNode.attrs.language ? `language-${currentNode.attrs.language}` : ''
    if (code.className !== codeClass) code.className = codeClass

    const isMermaid = language === 'mermaid'
    if (!isMermaid) showPreview = false
    toggleButton.hidden = !isMermaid
    toggleButton.title = showPreview ? t(locale, 'Edit code') : t(locale, 'Preview diagram')
    toggleButton.setAttribute('aria-label', toggleButton.title)
    toggleButton.replaceChildren(createIcon(showPreview ? CodeIcon : Eye))
    preview.hidden = !(isMermaid && showPreview)
    pre.hidden = isMermaid && showPreview

    renderToken += 1
    const token = renderToken
    if (renderTimer !== null) {
      window.clearTimeout(renderTimer)
      renderTimer = null
    }
    if (isMermaid && showPreview) {
      preview.innerHTML = `<div class="seven-code-block__hint">${t(locale, 'Rendering…')}</div>`
      renderTimer = window.setTimeout(() => {
        renderTimer = null
        void renderPreview(token)
      }, 250)
    } else {
      preview.replaceChildren()
    }
  }

  select.addEventListener('change', () => {
    const pos = getPos()
    if (typeof pos !== 'number') return
    const current = editor.state.doc.nodeAt(pos)
    if (!current) return
    const language = select.value === 'plaintext' ? null : select.value
    editor.view.dispatch(
      editor.state.tr.setNodeMarkup(pos, undefined, { ...current.attrs, language }),
    )
  })

  applyMode()

  return {
    dom,
    contentDOM: code,
    update: (nextNode: typeof node) => {
      const languageChanged = nextNode.attrs.language !== currentNode.attrs.language
      currentNode = nextNode
      if (languageChanged) showPreview = nextNode.attrs.language === 'mermaid'
      applyMode()
      return true
    },
    stopEvent: (event: Event) => {
      const target = event.target
      return (
        target instanceof Node &&
        (header.contains(target) || preview.contains(target))
      )
    },
    ignoreMutation: (mutation: ViewMutationRecord) => {
      if (mutation.type === 'attributes') return true
      return !(mutation.target instanceof Node && code.contains(mutation.target))
    },
    destroy: () => {
      renderToken += 1
      if (renderTimer !== null) window.clearTimeout(renderTimer)
      if (copyResetTimer !== null) window.clearTimeout(copyResetTimer)
    },
  }
}

export const SevenCodeBlock = CodeBlockLowlight.extend({
  addNodeView() {
    return (props: NodeViewRendererProps) => createCodeBlockNodeView(props)
  },
})

export { CODE_LANGUAGES, lowlight }

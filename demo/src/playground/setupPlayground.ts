import {
  createSevenEditor,
  createSevenToolbar,
  getMarkdown,
  setMarkdown,
  type Editor,
} from '../../../src'
import type { Lang } from '../i18n'
import { getCopy } from '../i18n'
import type { InspectorTimings } from '../inspector/buildTelemetry'

type SourceMode = 'markdown' | 'html' | 'json' | 'inspector'

const requireElement = <T extends HTMLElement>(root: HTMLElement, selector: string): T => {
  const element = root.querySelector<T>(selector)
  if (!element) throw new Error(`SevenEditor playground: missing element ${selector}`)
  return element
}

export interface PlaygroundHandlers {
  onEditorReady?: (info: { editor: Editor; timings: InspectorTimings }) => void
}

export function setupPlayground(
  root: HTMLElement,
  lang: Lang,
  handlers: PlaygroundHandlers = {},
): () => void {
  const copy = getCopy(lang)
  const editorElement = requireElement<HTMLElement>(root, '#editor')
  const toolbarElement = requireElement<HTMLElement>(root, '#toolbar')
  const statusElement = requireElement<HTMLElement>(root, '#status')
  const countElement = requireElement<HTMLElement>(root, '#count')
  const sourceTextarea = requireElement<HTMLTextAreaElement>(root, '#source-textarea')
  const sourceOutput = requireElement<HTMLPreElement>(root, '#source-output')
  const inspectorPanel = requireElement<HTMLElement>(root, '#inspector-panel')
  const sourceStatus = requireElement<HTMLElement>(root, '#source-status')
  const metricChars = requireElement<HTMLElement>(root, '#metric-chars')
  const metricBlocks = requireElement<HTMLElement>(root, '#metric-blocks')
  const metricMode = requireElement<HTMLElement>(root, '#metric-mode')
  const readOnlyToggle = requireElement<HTMLInputElement>(root, '#readonly-toggle')
  const resetButton = requireElement<HTMLButtonElement>(root, '#reset-button')
  const copyButton = requireElement<HTMLButtonElement>(root, '#copy-source')
  const sourceTabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-source-mode]'))
  const base = import.meta.env.BASE_URL
  const initialContent = copy.playground.initialContent.replace('./cover.svg', `${base}cover.svg`)

  let destroyed = false
  const bootStart = performance.now()
  const editor = createSevenEditor({
    element: editorElement,
    content: initialContent,
    placeholder: copy.playground.placeholder,
    locale: lang === 'zh' ? 'zh-CN' : 'en',
  })
  const editorDone = performance.now()
  const toolbar = createSevenToolbar(editor, toolbarElement)
  const toolbarDone = performance.now()
  const inspectorTab = copy.playground.inspector.title

  let sourceMode: SourceMode = 'markdown'
  let sourceTimer: number | null = null
  let copyTimer: number | null = null
  let isReadOnly = false

  const markdownText = () => getMarkdown(editor)

  const flushSourceEdit = () => {
    if (sourceTimer !== null) {
      window.clearTimeout(sourceTimer)
      sourceTimer = null
      if (sourceMode === 'markdown' && !isReadOnly) {
        setMarkdown(editor, sourceTextarea.value)
      }
    }
  }

  const renderSource = () => {
    if (sourceMode === 'inspector') {
      sourceTextarea.hidden = true
      sourceOutput.hidden = true
      inspectorPanel.hidden = false
    } else if (sourceMode === 'markdown') {
      inspectorPanel.hidden = true
      if (document.activeElement !== sourceTextarea) {
        sourceTextarea.value = markdownText()
      }
      sourceTextarea.hidden = false
      sourceTextarea.disabled = isReadOnly
      sourceOutput.hidden = true
    } else {
      inspectorPanel.hidden = true
      sourceTextarea.hidden = true
      sourceOutput.hidden = false
      sourceOutput.textContent =
        sourceMode === 'html'
          ? editor.getHTML()
          : JSON.stringify(editor.getJSON(), null, 2)
    }

    const modeLabel =
      sourceMode === 'inspector'
        ? inspectorTab
        : sourceMode === 'markdown'
          ? 'Markdown'
          : sourceMode === 'html'
            ? 'HTML'
            : 'JSON'
    metricMode.textContent = modeLabel
    copyButton.disabled = sourceMode === 'inspector'
    copyButton.hidden = sourceMode === 'inspector'
    sourceStatus.textContent =
      sourceMode === 'inspector'
        ? `${modeLabel} · ${copy.playground.statusReadOnly}`
        : sourceMode === 'markdown'
          ? isReadOnly
            ? copy.playground.sourceStatusReadOnly
            : copy.playground.sourceStatusEditable
          : `${modeLabel} · ${copy.playground.statusReadOnly}`
  }

  const updateStatus = (current: Editor) => {
    const storage = current.storage.characterCount as
      | { characters?: () => number }
      | undefined
    const characters = storage?.characters?.() ?? 0
    countElement.textContent = copy.playground.characterCount(characters)
    metricChars.textContent = String(characters)
    metricBlocks.textContent = String(current.state.doc.childCount)
    statusElement.textContent = current.isEditable
      ? copy.playground.statusReady
      : copy.playground.statusReadOnly
  }

  const handleEditorUpdate = () => {
    renderSource()
    updateStatus(editor)
  }

  editor.on('update', handleEditorUpdate)
  renderSource()
  updateStatus(editor)
  const readyDone = performance.now()
  handlers.onEditorReady?.({
    editor,
    timings: {
      editorMs: editorDone - bootStart,
      toolbarMs: toolbarDone - bootStart,
      readyMs: readyDone - bootStart,
    },
  })

  sourceTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const next = (tab.dataset.sourceMode as SourceMode | undefined) ?? 'markdown'
      if (next === sourceMode) return
      flushSourceEdit()
      sourceMode = next
      for (const other of sourceTabs) {
        const active = other === tab
        other.classList.toggle('is-active', active)
        other.setAttribute('aria-selected', String(active))
      }
      renderSource()
    })
  })

  const handleSourceInput = () => {
    if (sourceMode !== 'markdown' || isReadOnly) return
    if (sourceTimer !== null) window.clearTimeout(sourceTimer)
    sourceTimer = window.setTimeout(() => {
      sourceTimer = null
      if (destroyed || sourceMode !== 'markdown' || isReadOnly) return
      try {
        setMarkdown(editor, sourceTextarea.value)
      } catch (error) {
        console.warn('[seven-editor playground] Markdown parse failed:', error)
      }
    }, 420)
  }

  const handleReadOnlyChange = () => {
    isReadOnly = readOnlyToggle.checked
    editor.setEditable(!isReadOnly)
    toolbar.update()
    renderSource()
    updateStatus(editor)
  }

  const handleReset = () => {
    flushSourceEdit()
    editor.commands.setContent(initialContent)
    editor.commands.focus()
    renderSource()
    updateStatus(editor)
  }

  const handleCopy = async () => {
    flushSourceEdit()
    const text =
      sourceMode === 'markdown' ? sourceTextarea.value : sourceOutput.textContent ?? ''
    try {
      await navigator.clipboard.writeText(text)
      copyButton.textContent = copy.common.copied
    } catch {
      copyButton.textContent = copy.common.copyFallback
    }
    if (copyTimer !== null) window.clearTimeout(copyTimer)
    copyTimer = window.setTimeout(() => {
      copyTimer = null
      if (!destroyed) copyButton.textContent = copy.common.copy
    }, 1500)
  }

  sourceTextarea.addEventListener('input', handleSourceInput)
  readOnlyToggle.addEventListener('change', handleReadOnlyChange)
  resetButton.addEventListener('click', handleReset)
  copyButton.addEventListener('click', handleCopy)

  return () => {
    destroyed = true
    if (sourceTimer !== null) window.clearTimeout(sourceTimer)
    if (copyTimer !== null) window.clearTimeout(copyTimer)
    sourceTextarea.removeEventListener('input', handleSourceInput)
    readOnlyToggle.removeEventListener('change', handleReadOnlyChange)
    resetButton.removeEventListener('click', handleReset)
    copyButton.removeEventListener('click', handleCopy)
    toolbar.destroy()
    editor.destroy()
  }
}

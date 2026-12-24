import {
  createSevenEditor,
  createSevenToolbar,
  getMarkdown,
  setMarkdown,
  type Editor,
} from '../src'
import '../src/styles.css'
import './site.css'
import '@fontsource-variable/inter/index.css'
import '@fontsource/lora/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import 'katex/dist/katex.min.css'
import { setupTheme, type SiteTheme } from './theme'

const initialContent = `
<h1>SevenEditor</h1>
<p>A Notion-style rich text editor core built on <a href="https://tiptap.dev">Tiptap</a>. Type <code>/</code> to insert blocks, select text for the floating toolbar, or hover a block to drag it.</p>
<img src="./cover.svg" alt="SevenEditor" />
<h2>Everything in one core</h2>
<ul>
  <li><p>Slash commands, floating selection toolbar and hover block controls</p></li>
  <li><p>Drag-and-drop blocks with a drop indicator, duplicate, move and delete actions</p></li>
  <li><p>Markdown, tables, task lists, images, colored text and highlights</p></li>
  <li><p>Syntax-highlighted code, Mermaid diagrams and KaTeX math</p></li>
</ul>
<h2>Try it</h2>
<ul data-type="taskList">
  <li data-type="taskItem" data-checked="true"><label><input type="checkbox" checked="checked"><span></span></label><div><p>Toggle a task</p></div></li>
  <li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>Type <code>/</code> for the block menu</p></div></li>
  <li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>Collapse this section from the heading gutter</p></div></li>
</ul>
<h2>Fonts &amp; colors</h2>
<p><span style="font-family: 'Inter Variable', Inter, ui-sans-serif, system-ui, sans-serif">Inter</span> · <span style="font-family: Lora, Georgia, 'Times New Roman', serif">Lora</span> · <span style="font-family: 'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, monospace">JetBrains Mono</span></p>
<p><span style="font-size: 20px">20px text</span> · <span style="color: #dc2626">red text</span> · <mark data-color="#fef08a" style="background-color: #fef08a; color: inherit">highlighted text</mark></p>
<h2>Math</h2>
<p>Inline math: <span data-type="math-inline" class="math-inline" data-katex="E = mc^2"></span> and a block formula below.</p>
<div data-type="math-block" class="math-block" data-katex="\\int_0^1 x^2 \\, dx = \\frac{1}{3}"></div>
<h2>Mermaid</h2>
<pre><code class="language-mermaid">graph TD
  A[Write] --> B[Preview]
  B --> C[Publish]</code></pre>
<h2>Table</h2>
<table>
  <tbody>
    <tr><th><p>Feature</p></th><th><p>Status</p></th></tr>
    <tr><td><p>Core editor</p></td><td><p>Ready</p></td></tr>
    <tr><td><p>React adapter</p></td><td><p>Planned</p></td></tr>
    <tr><td><p>Vue 2 / Vue 3 adapters</p></td><td><p>Planned</p></td></tr>
  </tbody>
</table>
<h2>Code block</h2>
<pre><code class="language-ts">import { createSevenEditor } from 'seven-editor'
import 'seven-editor/style.css'
const editor = createSevenEditor({
  element: document.querySelector('#editor')!,
  content: '&lt;p&gt;Hello, SevenEditor.&lt;/p&gt;',
})</code></pre>
<blockquote><p>Framework-agnostic core, ready for React and Vue adapters.</p></blockquote>
`

type SourceMode = 'markdown' | 'html' | 'json'

function requireElement<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector)
  if (!element) throw new Error(`SevenEditor playground: missing element ${selector}`)
  return element
}

const editorElement = requireElement<HTMLElement>('#editor')
const toolbarElement = requireElement<HTMLElement>('#toolbar')
const statusElement = requireElement<HTMLElement>('#status')
const countElement = requireElement<HTMLElement>('#count')
const sourceTextarea = requireElement<HTMLTextAreaElement>('#source-textarea')
const sourceOutput = requireElement<HTMLPreElement>('#source-output')
const sourceStatus = requireElement<HTMLElement>('#source-status')
const metricChars = requireElement<HTMLElement>('#metric-chars')
const metricBlocks = requireElement<HTMLElement>('#metric-blocks')
const metricMode = requireElement<HTMLElement>('#metric-mode')
const readOnlyToggle = requireElement<HTMLInputElement>('#readonly-toggle')
const resetButton = requireElement<HTMLButtonElement>('#reset-button')
const copyButton = requireElement<HTMLButtonElement>('#copy-source')
const sourceTabs = Array.from(
  document.querySelectorAll<HTMLButtonElement>('[data-source-mode]'),
)

setupTheme((theme: SiteTheme) => {
  editorElement.dataset.theme = theme
})

const editor = createSevenEditor({
  element: editorElement,
  content: initialContent,
  placeholder: 'Type "/" to insert blocks…',
})

const toolbar = createSevenToolbar(editor, toolbarElement)

let sourceMode: SourceMode = 'markdown'
let sourceTimer: number | null = null
let isReadOnly = false

const markdownText = () => getMarkdown(editor)

function flushSourceEdit() {
  if (sourceTimer !== null) {
    window.clearTimeout(sourceTimer)
    sourceTimer = null
    if (sourceMode === 'markdown' && !isReadOnly) {
      setMarkdown(editor, sourceTextarea.value)
    }
  }
}

function renderSource() {
  if (sourceMode === 'markdown') {
    if (document.activeElement !== sourceTextarea) {
      sourceTextarea.value = markdownText()
    }
    sourceTextarea.hidden = false
    sourceTextarea.disabled = isReadOnly
    sourceOutput.hidden = true
  } else {
    sourceTextarea.hidden = true
    sourceOutput.hidden = false
    sourceOutput.textContent =
      sourceMode === 'html'
        ? editor.getHTML()
        : JSON.stringify(editor.getJSON(), null, 2)
  }

  const modeLabel = sourceMode === 'markdown' ? 'Markdown' : sourceMode === 'html' ? 'HTML' : 'JSON'
  metricMode.textContent = modeLabel
  sourceStatus.textContent =
    sourceMode === 'markdown'
      ? `Markdown · ${isReadOnly ? 'read only' : 'editable'}`
      : `${modeLabel} · read only`
}

function updateStatus(current: Editor) {
  const storage = current.storage.characterCount as { characters?: () => number } | undefined
  const characters = storage?.characters?.() ?? 0
  countElement.textContent = `${characters} character${characters === 1 ? '' : 's'}`
  metricChars.textContent = String(characters)
  metricBlocks.textContent = String(current.state.doc.childCount)
  statusElement.textContent = current.isEditable ? 'Ready' : 'Read only'
}

const handleEditorUpdate = () => {
  renderSource()
  updateStatus(editor)
}

editor.on('update', handleEditorUpdate)
renderSource()
updateStatus(editor)

for (const tab of sourceTabs) {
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
}

sourceTextarea.addEventListener('input', () => {
  if (sourceMode !== 'markdown' || isReadOnly) return
  if (sourceTimer !== null) window.clearTimeout(sourceTimer)
  sourceTimer = window.setTimeout(() => {
    sourceTimer = null
    if (sourceMode !== 'markdown' || isReadOnly) return
    try {
      setMarkdown(editor, sourceTextarea.value)
    } catch (error) {
      console.warn('[seven-editor playground] Markdown parse failed:', error)
    }
  }, 420)
})

readOnlyToggle.addEventListener('change', () => {
  isReadOnly = readOnlyToggle.checked
  editor.setEditable(!isReadOnly)
  toolbar.update()
  renderSource()
  updateStatus(editor)
})

resetButton.addEventListener('click', () => {
  flushSourceEdit()
  editor.commands.setContent(initialContent)
  editor.commands.focus()
  renderSource()
  updateStatus(editor)
})

copyButton.addEventListener('click', async () => {
  flushSourceEdit()
  const text =
    sourceMode === 'markdown' ? sourceTextarea.value : sourceOutput.textContent ?? ''
  try {
    await navigator.clipboard.writeText(text)
    copyButton.textContent = 'Copied'
    window.setTimeout(() => {
      copyButton.textContent = 'Copy'
    }, 1500)
  } catch {
    copyButton.textContent = 'Press ⌘C'
    window.setTimeout(() => {
      copyButton.textContent = 'Copy'
    }, 1500)
  }
})

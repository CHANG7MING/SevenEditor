import {
  createSevenEditor,
  createSevenToolbar,
  getMarkdown,
  type Editor,
} from '../src'
import '../src/styles.css'
import './style.css'
import '@fontsource-variable/inter/index.css'
import '@fontsource/lora/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import 'katex/dist/katex.min.css'

const initialContent = `
<h1>SevenEditor</h1>
<p>A Notion-style rich text editor core built on <a href="https://tiptap.dev">Tiptap</a>. Type <code>/</code> to insert blocks, select text for the floating toolbar, or hover a block to drag it.</p>
<img src="./cover.svg" alt="SevenEditor" />
<h2>What is included</h2>
<ul>
  <li><p>Slash command menu, floating selection toolbar and hover block controls</p></li>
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

function requireElement<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector)
  if (!element) throw new Error(`SevenEditor demo: missing element ${selector}`)
  return element
}

const editorElement = requireElement<HTMLElement>('#editor')
const toolbarElement = requireElement<HTMLElement>('#toolbar')
const outputElement = requireElement<HTMLElement>('#output')
const countElement = requireElement<HTMLElement>('#count')
const statusElement = requireElement<HTMLElement>('#status')

type OutputMode = 'markdown' | 'html'
let outputMode: OutputMode = 'markdown'

function renderOutput(editor: Editor) {
  outputElement.textContent = outputMode === 'markdown' ? getMarkdown(editor) : editor.getHTML()
}

function updateStatus(editor: Editor) {
  const storage = editor.storage.characterCount as { characters?: () => number } | undefined
  const count = storage?.characters?.() ?? 0
  countElement.textContent = `${count} character${count === 1 ? '' : 's'}`
  statusElement.textContent = editor.isEditable ? 'Ready' : 'Read only'
}

const editor = createSevenEditor({
  element: editorElement,
  content: initialContent,
  placeholder: 'Type "/" to insert blocks…',
  onUpdate: ({ editor: current }) => {
    renderOutput(current)
    updateStatus(current)
  },
  onCreate: ({ editor: current }) => {
    renderOutput(current)
    updateStatus(current)
  },
})

createSevenToolbar(editor, toolbarElement)

const outputTabs = Array.from(
  document.querySelectorAll<HTMLButtonElement>('.output-tab'),
)

for (const tab of outputTabs) {
  tab.addEventListener('click', () => {
    outputMode = tab.dataset.output === 'html' ? 'html' : 'markdown'
    for (const other of outputTabs) {
      const active = other === tab
      other.classList.toggle('is-active', active)
      other.setAttribute('aria-selected', String(active))
    }
    renderOutput(editor)
  })
}

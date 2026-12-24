import { createSevenEditor, getMarkdown, type Editor } from '../src'
import '../src/styles.css'
import './style.css'

const initialContent = `
<h1>SevenEditor</h1>
<p>A Notion-style rich text editor core built on <a href="https://tiptap.dev">Tiptap</a>. Type <code>/</code> on a new line to insert blocks.</p>
<img src="./cover.svg" alt="SevenEditor" />
<h2>What is included</h2>
<ul>
  <li><p>Slash command menu with headings, lists, tasks, quotes, code, tables, dividers and images</p></li>
  <li><p>Markdown in and out, plus HTML and JSON through Tiptap</p></li>
  <li><p>Collapsible headings, task lists and resizable tables</p></li>
</ul>
<h2>Try it</h2>
<ul data-type="taskList">
  <li data-type="taskItem" data-checked="true"><label><input type="checkbox" checked="checked"><span></span></label><div><p>Toggle a task</p></div></li>
  <li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>Type <code>/</code> for the block menu</p></div></li>
  <li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>Collapse this section from the heading gutter</p></div></li>
</ul>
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

interface ToolbarButton {
  label: string
  title: string
  command: (editor: Editor) => void
  active?: (editor: Editor) => boolean
}

type ToolbarEntry = ToolbarButton | { separator: true }

const activeButtons: Array<{ element: HTMLButtonElement; active: (editor: Editor) => boolean }> = []
let outputMode: OutputMode = 'markdown'

function updateToolbar(editor: Editor) {
  for (const { element, active } of activeButtons) {
    const isActive = active(editor)
    element.classList.toggle('is-active', isActive)
    element.setAttribute('aria-pressed', String(isActive))
  }
}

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
    updateToolbar(current)
    renderOutput(current)
    updateStatus(current)
  },
  onSelectionUpdate: ({ editor: current }) => updateToolbar(current),
  onCreate: ({ editor: current }) => {
    renderOutput(current)
    updateStatus(current)
  },
})

const toolbarEntries: ToolbarEntry[] = [
  { label: '↶', title: 'Undo', command: (current) => current.chain().focus().undo().run() },
  { label: '↷', title: 'Redo', command: (current) => current.chain().focus().redo().run() },
  { separator: true },
  {
    label: 'H1',
    title: 'Heading 1',
    command: (current) => current.chain().focus().toggleHeading({ level: 1 }).run(),
    active: (current) => current.isActive('heading', { level: 1 }),
  },
  {
    label: 'H2',
    title: 'Heading 2',
    command: (current) => current.chain().focus().toggleHeading({ level: 2 }).run(),
    active: (current) => current.isActive('heading', { level: 2 }),
  },
  {
    label: 'H3',
    title: 'Heading 3',
    command: (current) => current.chain().focus().toggleHeading({ level: 3 }).run(),
    active: (current) => current.isActive('heading', { level: 3 }),
  },
  { separator: true },
  {
    label: 'B',
    title: 'Bold',
    command: (current) => current.chain().focus().toggleBold().run(),
    active: (current) => current.isActive('bold'),
  },
  {
    label: 'I',
    title: 'Italic',
    command: (current) => current.chain().focus().toggleItalic().run(),
    active: (current) => current.isActive('italic'),
  },
  {
    label: 'U',
    title: 'Underline',
    command: (current) => current.chain().focus().toggleUnderline().run(),
    active: (current) => current.isActive('underline'),
  },
  {
    label: 'S',
    title: 'Strikethrough',
    command: (current) => current.chain().focus().toggleStrike().run(),
    active: (current) => current.isActive('strike'),
  },
  {
    label: '</>',
    title: 'Inline code',
    command: (current) => current.chain().focus().toggleCode().run(),
    active: (current) => current.isActive('code'),
  },
  { separator: true },
  {
    label: '• List',
    title: 'Bullet list',
    command: (current) => current.chain().focus().toggleBulletList().run(),
    active: (current) => current.isActive('bulletList'),
  },
  {
    label: '1. List',
    title: 'Numbered list',
    command: (current) => current.chain().focus().toggleOrderedList().run(),
    active: (current) => current.isActive('orderedList'),
  },
  {
    label: '☑ Task',
    title: 'Task list',
    command: (current) => current.chain().focus().toggleTaskList().run(),
    active: (current) => current.isActive('taskList'),
  },
  { separator: true },
  {
    label: '❝ Quote',
    title: 'Quote',
    command: (current) => current.chain().focus().toggleBlockquote().run(),
    active: (current) => current.isActive('blockquote'),
  },
  {
    label: '{ } Code',
    title: 'Code block',
    command: (current) => current.chain().focus().toggleCodeBlock().run(),
    active: (current) => current.isActive('codeBlock'),
  },
  {
    label: 'Clear',
    title: 'Clear formatting',
    command: (current) => current.chain().focus().unsetAllMarks().clearNodes().run(),
  },
]

for (const entry of toolbarEntries) {
  if ('separator' in entry) {
    const separator = document.createElement('span')
    separator.className = 'toolbar__separator'
    separator.setAttribute('aria-hidden', 'true')
    toolbarElement.appendChild(separator)
    continue
  }

  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'toolbar__button'
  button.textContent = entry.label
  button.title = entry.title
  button.setAttribute('aria-label', entry.title)
  button.addEventListener('mousedown', (event) => event.preventDefault())
  button.addEventListener('click', () => {
    entry.command(editor)
    updateToolbar(editor)
  })
  toolbarElement.appendChild(button)

  if (entry.active) activeButtons.push({ element: button, active: entry.active })
}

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

updateToolbar(editor)

import '@fontsource-variable/inter/index.css'
import '@fontsource/lora/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import '../../src/styles.css'
import 'katex/dist/katex.min.css'
import '../site.css'
import './webview.css'
import {
  createSevenEditor,
  createSevenToolbar,
  getMarkdown,
  setMarkdown,
  translateSevenEditorText,
  type Editor,
} from '../../src'

type BridgeTheme = 'light' | 'dark'
type BridgeReadOnly = boolean

interface BridgeContent {
  markdown: string
  html: string
  json: unknown
  characters: number
  blocks: number
  readOnly: boolean
}

type BridgeAction =
  | 'setMarkdown'
  | 'setHTML'
  | 'setJSON'
  | 'setContent'
  | 'getMarkdown'
  | 'getHTML'
  | 'getJSON'
  | 'getContent'
  | 'setReadOnly'
  | 'setTheme'
  | 'focus'

interface BridgeCommand {
  type: 'seven-editor:command'
  id?: string | number
  action: BridgeAction | string
  payload?: unknown
}

interface NativeBridgeWindow extends Window {
  ReactNativeWebView?: { postMessage: (message: string) => void }
  webkit?: {
    messageHandlers?: {
      SevenEditor?: { postMessage: (message: unknown) => void }
    }
  }
  AndroidBridge?: { postMessage: (message: string) => void }
  SevenEditorBridge?: {
    command: (action: string, payload?: unknown) => unknown
    setMarkdown: (markdown: string) => void
    getContent: () => BridgeContent
  }
}

const nativeWindow = window as NativeBridgeWindow

const params = new URLSearchParams(window.location.search)
const locale = params.get('locale') === 'zh-CN' ? 'zh-CN' : 'en'
const initialTheme: BridgeTheme = params.get('theme') === 'dark' ? 'dark' : 'light'
const initialReadOnly = params.get('readonly') === '1'
const editorElement = document.getElementById('editor')
const toolbarElement = document.getElementById('toolbar')
const statusElement = document.getElementById('native-status')

if (!editorElement || !toolbarElement) {
  throw new Error('SevenEditor WebView bridge: missing #editor or #toolbar')
}

const t = (text: string) => translateSevenEditorText(locale, text)

document.documentElement.lang = locale
document.documentElement.dataset.sevenTheme = initialTheme

const sendToNative = (message: Record<string, unknown>) => {
  const text = JSON.stringify(message)
  nativeWindow.ReactNativeWebView?.postMessage(text)
  nativeWindow.webkit?.messageHandlers?.SevenEditor?.postMessage(text)
  nativeWindow.AndroidBridge?.postMessage(text)
}

const setTheme = (theme: unknown) => {
  const next: BridgeTheme = theme === 'dark' ? 'dark' : 'light'
  document.documentElement.dataset.sevenTheme = next
  editorElement.dataset.theme = next
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (meta) meta.content = next === 'dark' ? '#17130f' : '#f6f1ec'
}

const characters = (editor: Editor) => {
  const storage = editor.storage.characterCount as
    | { characters?: () => number }
    | undefined
  return storage?.characters?.() ?? 0
}

const editor = createSevenEditor({
  element: editorElement,
  locale,
  content: '<h1>SevenEditor</h1><p>WebView bridge is ready.</p>',
  placeholder: t('Type "/" to insert blocks…'),
})
const toolbar = createSevenToolbar(editor, toolbarElement)

setTheme(initialTheme)
editorElement.dataset.readonly = String(initialReadOnly)
if (initialReadOnly) {
  editor.setEditable(false)
  toolbar.update()
}
if (statusElement) {
  statusElement.textContent = locale === 'zh-CN' ? 'WebView 桥接就绪' : 'WebView bridge ready'
}

const getContent = (): BridgeContent => ({
  markdown: getMarkdown(editor),
  html: editor.getHTML(),
  json: editor.getJSON(),
  characters: characters(editor),
  blocks: editor.state.doc.childCount,
  readOnly: !editor.isEditable,
})

const setContent = (payload: unknown) => {
  if (payload && typeof payload === 'object' && 'format' in payload) {
    const { format, value } = payload as {
      format?: 'markdown' | 'html' | 'json'
      value?: unknown
    }
    if (format === 'markdown') {
      setMarkdown(editor, String(value ?? ''))
      return
    }
    if (format === 'json') {
      editor.commands.setContent((value ?? null) as never)
      return
    }
    editor.commands.setContent(String(value ?? ''))
    return
  }
  editor.commands.setContent(String(payload ?? ''))
}

const runAction = (action: string, payload?: unknown): unknown => {
  switch (action) {
    case 'setMarkdown':
      setMarkdown(editor, String(payload ?? ''))
      return true
    case 'setHTML':
      editor.commands.setContent(String(payload ?? ''))
      return true
    case 'setJSON':
      editor.commands.setContent((payload ?? null) as never)
      return true
    case 'setContent':
      setContent(payload)
      return true
    case 'getMarkdown':
      return getMarkdown(editor)
    case 'getHTML':
      return editor.getHTML()
    case 'getJSON':
      return editor.getJSON()
    case 'getContent':
      return getContent()
    case 'setReadOnly': {
      const readOnly = Boolean(payload)
      editor.setEditable(!readOnly)
      editorElement.dataset.readonly = String(readOnly)
      toolbar.update()
      return true
    }
    case 'setTheme':
      setTheme(payload)
      return true
    case 'focus':
      editor.commands.focus()
      return true
    default:
      throw new Error(`Unknown SevenEditor bridge action: ${action}`)
  }
}

const respond = (command: BridgeCommand) => {
  try {
    const result = runAction(command.action, command.payload)
    sendToNative({
      type: 'seven-editor:response',
      id: command.id,
      action: command.action,
      ok: true,
      payload: result,
    })
  } catch (error) {
    sendToNative({
      type: 'seven-editor:response',
      id: command.id,
      action: command.action,
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    })
  }
}

nativeWindow.SevenEditorBridge = {
  command: (action, payload) => runAction(action, payload),
  setMarkdown: (markdown) => {
    setMarkdown(editor, markdown)
  },
  getContent,
}

window.addEventListener('message', (event) => {
  let data: unknown = event.data
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch {
      return
    }
  }
  if (!data || typeof data !== 'object') return
  if ((data as { type?: string }).type !== 'seven-editor:command') return
  respond(data as BridgeCommand)
})

let changeTimer: number | null = null
const sendChange = () => {
  if (changeTimer !== null) return
  changeTimer = window.setTimeout(() => {
    changeTimer = null
    const content = getContent()
    sendToNative({
      type: 'seven-editor:change',
      payload: {
        markdown: content.markdown,
        characters: content.characters,
        blocks: content.blocks,
        readOnly: content.readOnly,
      },
    })
  }, 180)
}

editor.on('update', sendChange)
window.addEventListener('pagehide', () => {
  if (changeTimer !== null) window.clearTimeout(changeTimer)
  toolbar.destroy()
  editor.destroy()
})

sendToNative({
  type: 'seven-editor:ready',
  payload: {
    version: '0.1.0',
    locale,
    theme: initialTheme,
    readOnly: initialReadOnly,
  },
})

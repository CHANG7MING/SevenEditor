import type { Editor } from '../../../src'
import type { Telemetry, TelemetryTimer } from './telemetry'

export interface InspectorTimings {
  editorMs: number
  toolbarMs: number
  readyMs: number
}

const wait = (name: string): TelemetryTimer => ({
  name,
  duration: 0,
  status: 'resolved',
})

const UI_EXTENSIONS = new Set([
  'slashMenu',
  'blockControls',
  'floatingToolbar',
  'headingFold',
])

const PROSE_EXTENSIONS = new Set([
  'placeholder',
  'characterCount',
  'history',
  'dropcursor',
  'gapcursor',
  'textAlign',
  'trailingNode',
  'imageUpload',
])

const TEXT_NODES = new Set([
  'doc',
  'paragraph',
  'text',
  'hardBreak',
  'horizontalRule',
  'heading',
])

const LIST_NODES = new Set([
  'bulletList',
  'orderedList',
  'listItem',
  'taskList',
  'taskItem',
])

const MEDIA_NODES = new Set(['image', 'sevenImage'])
const TABLE_NODES = new Set(['table', 'tableRow', 'tableHeader', 'tableCell'])
const MATH_NODES = new Set(['mathInline', 'mathBlock'])
const MARKS = new Set([
  'bold',
  'italic',
  'strike',
  'code',
  'underline',
  'highlight',
  'link',
  'textStyle',
  'color',
])

const packageFor = (group: string) => {
  switch (group) {
    case 'Formatting':
    case 'Typography':
      return '@seven-editor/formatting'
    case 'Code':
    case 'Media':
      return '@seven-editor/content'
    case 'Table':
      return '@seven-editor/table'
    case 'Math':
      return '@seven-editor/math'
    case 'UI':
      return '@seven-editor/ui'
    case 'Markdown':
      return '@seven-editor/markdown'
    default:
      return '@seven-editor/core'
  }
}

const extensionProfile = (name: string, type: string) => {
  if (type === 'node') {
    if (TEXT_NODES.has(name)) return { group: 'Text', kind: 'NodeSchema' }
    if (LIST_NODES.has(name)) return { group: 'Lists', kind: 'NodeSchema' }
    if (MEDIA_NODES.has(name)) return { group: 'Media', kind: 'NodeSchema' }
    if (TABLE_NODES.has(name)) return { group: 'Table', kind: 'NodeSchema' }
    if (MATH_NODES.has(name)) return { group: 'Math', kind: 'NodeSchema' }
    if (name === 'blockquote') return { group: 'Blocks', kind: 'NodeSchema' }
    if (name === 'codeBlock') return { group: 'Code', kind: 'NodeSchema' }
    return { group: 'Nodes', kind: 'NodeSchema' }
  }
  if (type === 'mark') {
    return { group: MARKS.has(name) ? 'Marks' : 'Marks', kind: 'MarkSchema' }
  }
  if (UI_EXTENSIONS.has(name)) return { group: 'UI', kind: 'Prose' }
  if (name === 'markdown') return { group: 'Markdown', kind: 'Remark' }
  if (name === 'imageUpload') return { group: 'Media', kind: 'Prose' }
  if (PROSE_EXTENSIONS.has(name)) return { group: 'Editor', kind: 'Prose' }
  if (name === 'fontFamily' || name === 'fontSize') {
    return { group: 'Formatting', kind: 'Config' }
  }
  if (name === 'sevenLocale') return { group: 'Locale', kind: 'Config' }
  return { group: 'Extensions', kind: 'Config' }
}

const commandProfile = (name: string) => {
  const lower = name.toLowerCase()
  if (lower.includes('table')) return { group: 'Table', pkg: '@seven-editor/table' }
  if (lower.includes('math') || lower.includes('formula')) {
    return { group: 'Math', pkg: '@seven-editor/math' }
  }
  if (lower.includes('image') || lower.includes('mermaid')) {
    return { group: 'Media', pkg: '@seven-editor/content' }
  }
  if (
    lower.includes('tasklist') ||
    lower.includes('bulletlist') ||
    lower.includes('orderedlist') ||
    lower.includes('listitem')
  ) {
    return { group: 'Lists', pkg: '@seven-editor/core' }
  }
  if (
    lower.includes('heading') ||
    lower.includes('paragraph') ||
    lower.includes('blockquote') ||
    lower.includes('codeblock') ||
    lower.includes('horizontalrule') ||
    lower.includes('hardbreak')
  ) {
    return { group: 'Blocks', pkg: '@seven-editor/core' }
  }
  if (
    lower.includes('bold') ||
    lower.includes('italic') ||
    lower.includes('strike') ||
    lower.includes('underline') ||
    lower.includes('highlight') ||
    lower.includes('code')
  ) {
    return { group: 'Marks', pkg: '@seven-editor/formatting' }
  }
  if (
    lower.includes('color') ||
    lower.includes('font') ||
    lower.includes('textstyle') ||
    lower.includes('textalign')
  ) {
    return { group: 'Formatting', pkg: '@seven-editor/formatting' }
  }
  if (lower.includes('link')) return { group: 'Links', pkg: '@seven-editor/formatting' }
  if (lower.includes('undo') || lower.includes('redo') || lower.includes('history')) {
    return { group: 'History', pkg: '@seven-editor/core' }
  }
  if (
    lower.includes('focus') ||
    lower.includes('blur') ||
    lower.includes('select') ||
    lower.includes('scrollintoview')
  ) {
    return { group: 'Selection', pkg: '@seven-editor/core' }
  }
  return { group: 'Commands', pkg: '@seven-editor/core' }
}

export function buildTelemetry(editor: Editor, timings: InspectorTimings) {
  const telemetry: Telemetry[] = []
  const manager = editor.extensionManager as unknown as {
    extensions?: Array<{ name?: string; type?: string }>
  }
  const extensions = manager.extensions ?? []

  for (const extension of extensions) {
    if (!extension.name) continue
    const name = String(extension.name)
    const type = extension.type === 'node' || extension.type === 'mark' ? extension.type : 'extension'
    const profile = extensionProfile(name, type)
    const kind = profile.kind
    telemetry.push({
      metadata: {
        displayName: `${kind}<${name}>`,
        package: packageFor(profile.group),
        group: profile.group,
        description: `Tiptap ${type} extension: ${name}`,
      },
      injectedSlices: [],
      consumedSlices: [],
      recordedTimers: [],
      waitTimers: [wait(UI_EXTENSIONS.has(name) ? 'toolbarReady' : 'editorReady')],
    })
  }

  Object.keys(editor.commands)
    .sort()
    .forEach((name) => {
      const profile = commandProfile(name)
      telemetry.push({
        metadata: {
          displayName: `Command<${name}>`,
          package: profile.pkg,
          group: profile.group,
          description: `Editor command: ${name}`,
        },
        injectedSlices: [],
        consumedSlices: [],
        recordedTimers: [],
        waitTimers: [wait('editorReady')],
      })
    })

  const phases: Array<{
    name: string
    timer: string
    duration: number
    waits: string[]
    description: string
  }> = [
    {
      name: 'Editor',
      timer: 'editorReady',
      duration: timings.editorMs,
      waits: [],
      description: 'Create the Tiptap editor, schema and ProseMirror view.',
    },
    {
      name: 'Toolbar',
      timer: 'toolbarReady',
      duration: timings.toolbarMs,
      waits: ['editorReady'],
      description: 'Build the editor toolbar.',
    },
    {
      name: 'Ready',
      timer: 'ready',
      duration: timings.readyMs,
      waits: ['toolbarReady'],
      description: 'Render source panels and the initial playground state.',
    },
  ]
  phases.forEach((phase) => {
    telemetry.push({
      metadata: {
        displayName: phase.name,
        package: '@seven-editor/core',
        group: 'Boot',
        description: phase.description,
      },
      injectedSlices: [],
      consumedSlices: [],
      recordedTimers: [
        {
          name: phase.timer,
          duration: Math.max(0, Math.round(phase.duration)),
          status: 'resolved',
        },
      ],
      waitTimers: phase.waits.map(wait),
    })
  })

  return {
    telemetry,
    nodeTypes: Object.keys(editor.schema.nodes),
    markTypes: Object.keys(editor.schema.marks),
  }
}

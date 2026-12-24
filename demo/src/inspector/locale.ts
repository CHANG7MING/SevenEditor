import type { Lang } from '../i18n'

let current: Lang = 'en'

export const setInspectorLocale = (lang: Lang) => {
  current = lang
}

const zh: Record<string, string> = {
  'Waiting for the editor…': '等待编辑器…',
  Diagram: '图谱',
  List: '列表',
  'Search plugins, groups, packages': '搜索插件、分组、包',
  'Search plugins': '搜索插件',
  match: '个结果',
  matches: '个结果',
  plugins: '插件',
  plugin: '插件',
  groups: '分组',
  group: '分组',
  packages: '包',
  package: '包',
  'booted in': '启动耗时',
  core: '核心',
  'no metadata': '无元数据',
  'no group': '未分组',
  dependants: '个依赖',
  setup: '初始化',
  'plugins that wait on no timer': '不等待任何计时器的插件',
  'done at': '完成于',
  'Pause boot replay': '暂停启动回放',
  'Replay boot': '回放启动过程',
  'Resume boot replay': '继续启动回放',
  'Boot replay position': '启动回放位置',
  'replayed in slow motion': '慢动作回放',
  doc: '文档',
  'click into the editor': '点击编辑器',
  'Core · boot order': '核心 · 启动顺序',
  cursor: '光标',
  Details: '详情',
  'Close details': '关闭详情',
  none: '无',
  'Injected by': '注入来源：',
  'Injected by this plugin': '由当前插件注入',
  'Injected by a plugin without metadata': '由无元数据的插件注入',
  refresh: '刷新',
  Additional: '附加',
  'Timers recorded': '记录的计时器',
  'Waits on': '等待',
  Injects: '注入',
  Consumes: '消费',
  'Plugin map': '插件图谱',
  'core timers': '个核心计时器',
  timer: '计时器',
  'core timer · no metadata': '核心计时器 · 无元数据',
  'feature group': '功能分组',
  'plugins without a group': '未分组插件',
  'Depends on': '依赖',
  'Read the slice values again': '重新读取切片值',
  'The editor was re-created; this snapshot is out of date.': '编辑器已被重新创建，此快照已过期。',
  schema: 'Schema',
  schemas: 'Schema',
  command: '命令',
  commands: '命令',
  keymap: '快捷键',
  keymaps: '快捷键',
  'input / paste rule': '输入 / 粘贴规则',
  'input / paste rules': '输入 / 粘贴规则',
  rule: '规则',
  rules: '规则',
  'prose plugin': 'Prose 插件',
  'prose plugins': 'Prose 插件',
  prose: 'Prose',
  'remark plugin': 'Remark 插件',
  'remark plugins': 'Remark 插件',
  remark: 'Remark',
  config: '配置',
  configs: '配置',
  other: '其他',
}

export const it = (text: string) => (current === 'zh' ? zh[text] ?? text : text)

export const inspectorMapAria = (plugins: number, cores: number) =>
  current === 'zh'
    ? `插件图谱：${plugins} 个插件，${cores} 个核心计时器`
    : `Plugin map: ${plugins} plugins around ${cores} core timers`

export const coreResolution = (
  timer: string,
  duration: number | null,
  dependants: number,
) =>
  current === 'zh'
    ? `${timer} 在核心插件初始化后 ${duration ?? '—'} ms 完成；${dependants} 个插件依赖它。`
    : `${timer} resolved ${duration ?? '—'} ms after the core plugins were set up; ${dependants} plugins depend on it.`

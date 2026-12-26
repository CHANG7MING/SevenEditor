export type Lang = 'en' | 'zh'

const en = {
  common: {
    docs: 'Docs',
    playground: 'Playground',
    github: 'GitHub',
    npm: 'npm',
    primaryNav: 'Primary',
    docsSidebar: 'Documentation',
    themeToDark: 'Switch to dark mode',
    themeToLight: 'Switch to light mode',
    languageLabel: '中文',
    languageAria: 'Switch language to Chinese',
    footerLicensed: 'MIT Licensed · SevenEditor',
    copy: 'Copy',
    copied: 'Copied',
    copyFallback: 'Press ⌘C',
  },
  landing: {
    navAria: 'Primary',
    dotsAria: 'Sections',
    sectionLabels: ['SevenEditor overview', 'Features', 'Specifications', 'Get started'],
    dotsLabels: ['Go to section 1', 'Go to section 2', 'Go to section 3', 'Go to section 4'],
    hero: {
      eyebrow: 'Open-source · MIT',
      title: 'A Notion-style editor core for the web.',
      copy: 'Slash commands, floating toolbars, drag-and-drop blocks, Markdown, code, math and Mermaid — built on Tiptap and ready for React, Vue and native apps.',
      playground: 'Open Playground',
      docs: 'Read the docs',
      meta: '0.1.0 · npm install seven-editor',
      by: 'by',
      giant: 'seven',
      menu: {
        kicker: 'Slash menu',
        heading: 'Heading',
        table: 'Table',
        math: 'Math',
        mermaid: 'Mermaid',
      },
      math: { kicker: 'KaTeX', caption: 'Inline and block math' },
      mermaid: { kicker: 'Mermaid', write: 'Write', preview: 'Preview', publish: 'Publish' },
      code: { kicker: 'Code' },
    },
    features: {
      eyebrow: 'Everything in one core',
      title: 'An editor that feels effortless.',
      p1: 'SevenEditor distills the writing experience to the essentials: a calm surface, fast commands and blocks that behave the way you expect.',
      p2: 'Block editing, slash commands, code, math and diagrams live in one typed core that stays out of the way while you write.',
      button: 'Explore features',
      imageAlt: 'SevenEditor playground',
      giant: 'features',
    },
    specs: {
      eyebrow: 'Built to extend',
      title: 'One core, every surface.',
      copy: 'The editor engine is framework-agnostic and fully typed. Reuse the same extension set in a web app today, an H5 page, a WebView or a future native adapter.',
      faq: [
        {
          q: 'What is SevenEditor?',
          a: 'SevenEditor is an open-source, framework-agnostic Notion-style rich text editor core built on Tiptap. It includes slash commands, floating toolbars, block editing, Markdown, tables, code highlighting, KaTeX math and Mermaid diagrams.',
        },
        {
          q: 'Can I use SevenEditor with React or Vue?',
          a: 'Yes. The core is framework-agnostic, and the React and Vue adapters use the same typed extension set.',
        },
      ],
      button: 'Try the playground',
      blocks: 'Blocks',
      heading: 'Heading',
      table: 'Table',
      math: 'Math',
      codeKicker: 'TypeScript',
      list: [
        { label: 'Tiptap core', value: 'ProseMirror document model' },
        { label: 'Output', value: 'ESM + CJS + types' },
        { label: 'Adapters', value: 'React · Vue 2 / Vue 3' },
        { label: 'Extras', value: 'KaTeX + Mermaid' },
        { label: 'License', value: 'MIT, open source' },
        { label: 'Bundle', value: 'Tree-shakeable, lazy Mermaid' },
      ],
    },
    open: {
      eyebrow: 'Open source · MIT',
      title: 'Start building with SevenEditor.',
      copy: 'Install the package, mount the editor and bring your own UI. The core, toolbar and playground are all MIT licensed.',
      playground: 'Open Playground',
      quickStart: 'Quick start',
      install: 'npm install seven-editor',
      giant: 'open',
    },
  },
  docs: {
    title: 'A Notion-style editor core for the web.',
    lead: 'SevenEditor is a framework-agnostic rich text editor built on Tiptap. It ships with slash commands, floating toolbars, drag-and-drop blocks, Markdown, rich tables, syntax-highlighted code, Mermaid diagrams and KaTeX math — with a clean extension API for React and Vue adapters.',
    badges: ['v0.1.0', 'MIT License', 'TypeScript', 'Framework agnostic'],
    openPlayground: 'Open Playground',
    quickStartButton: 'Quick start',
    sidebar: [
      {
        title: 'Getting started',
        links: [
          { id: 'overview', label: 'Overview' },
          { id: 'quick-start', label: 'Quick start' },
          { id: 'features', label: 'Features' },
          { id: 'playground', label: 'Playground' },
        ],
      },
      {
        title: 'Guides',
        links: [
          { id: 'concepts', label: 'Core concepts' },
          { id: 'customize', label: 'Customize' },
          { id: 'content', label: 'Code, math & Mermaid' },
          { id: 'fonts', label: 'Fonts' },
        ],
      },
      {
        title: 'Reference',
        links: [
          { id: 'api', label: 'API' },
          { id: 'adapters', label: 'Framework adapters' },
          { id: 'platforms', label: 'H5 & native' },
          { id: 'publishing', label: 'Publishing' },
        ],
      },
    ],
    community: 'Community',
    quickStart: {
      title: 'Quick start',
      copy: 'Install the package and mount the editor and its toolbar into any page.',
      callout: '**Styles:** the default stylesheet expects about 26px of horizontal space in the editor gutter for heading fold buttons and block controls.',
    },
    features: {
      title: 'Features',
      copy: 'Everything needed for a productive, Notion-like writing surface.',
      cards: [
        { icon: 'menu', title: 'Slash commands', description: 'Type `/` to insert headings, lists, tables, code, math, Mermaid and more.' },
        { icon: 'block', title: 'Block editing', description: 'Hover controls add blocks, drag to reorder with a drop indicator and open a block action menu.' },
        { icon: 'bold', title: 'Floating toolbar', description: 'Select text for quick formatting, text and highlight colors, links and clearing marks.' },
        { icon: 'file', title: 'Markdown', description: 'Parse and serialize Markdown with `tiptap-markdown`, including tables and task lists.' },
        { icon: 'code', title: 'Code & Mermaid', description: 'Syntax-highlighted code blocks with a language picker, copy feedback and live Mermaid previews.' },
        { icon: 'type', title: 'Math', description: 'Inline and block KaTeX formulas, editable from a clean in-page dialog.' },
        { icon: 'image', title: 'Images', description: 'Upload from your device, paste or drop files, insert by URL and resize with corner handles.' },
        { icon: 'table', title: 'Rich content', description: 'Resizable tables, task lists, resizable images, text alignment, highlights, links and collapsible headings.' },
        { icon: 'sliders', title: 'Customizable', description: 'Replace menus, toolbar items, floating toolbar buttons, block actions, drag behavior and font presets.' },
      ],
    },
    playground: {
      title: 'Playground',
      before: 'Edit a full-featured document, inspect its Markdown, HTML or JSON source and copy it out. The ',
      link: 'playground',
      after: ' runs the published package API.',
      imageAlt: 'SevenEditor playground',
    },
    concepts: {
      title: 'Core concepts',
      copy: '`createSevenEditor` creates a framework-agnostic Tiptap editor. The default extension set is exported separately so React, Vue 2 and Vue 3 adapters can reuse it.',
      callout: 'The engine has no React or Vue dependency. The slash menu, floating toolbar, block controls and code block node view are plain DOM and work with any framework.',
    },
    customize: {
      title: 'Customize',
      copy: 'Every command surface is built from plain item objects. Keep the defaults and change only what your product needs.',
      after: 'Customize the toolbar with `createSevenToolbar(editor, container, { items })`, or build your own UI from the exported Tiptap extensions and helper factories.',
    },
    content: {
      title: 'Code, math & Mermaid',
      p1: 'Code blocks use lowlight (highlight.js) with common languages, a language selector, a copy button and Mermaid previews. Mermaid loads lazily on first render.',
      p2: 'Math nodes render with KaTeX. Import `seven-editor/katex.css` when math is enabled, and double-click a formula to edit it.',
      callout: '**Try it:** type `/` in the playground and choose Inline Math, Math Block or Mermaid Diagram.',
    },
    fonts: {
      title: 'Fonts',
      p1: 'The toolbar includes font family and size controls. `SEVEN_EDITOR_FONTS` only lists fonts that are free for commercial use, with a license note for each entry. SevenEditor does not bundle font files; load whichever families you offer.',
      p2: 'The demo loads Inter, Lora and JetBrains Mono through Fontsource (all SIL Open Font License 1.1). Roboto and Open Sans are Apache License 2.0.',
    },
    api: {
      title: 'API',
      copy: '`createSevenEditor` accepts Tiptap editor options plus:',
      headings: ['Option', 'Type', 'Description'],
      rows: [
        { option: 'element', type: 'HTMLElement', description: 'Required host element.' },
        { option: 'content', type: 'string | JSONContent', description: 'Initial content; strings support Markdown and HTML.' },
        { option: 'placeholder', type: 'string', description: 'Placeholder for empty text blocks.' },
        { option: 'slashMenu', type: 'SlashMenuOptions | false', description: 'Slash command menu items and image picker.' },
        { option: 'blockControls', type: 'BlockControlsOptions | boolean', description: 'Hover +, drag handle, insert items and block actions.' },
        { option: 'floatingToolbar', type: 'FloatingToolbarOptions | boolean', description: 'Floating selection toolbar items.' },
        { option: 'headingFold', type: 'boolean', description: 'Collapsible headings. Default true.' },
        { option: 'markdown', type: 'boolean', description: 'tiptap-markdown integration. Default true.' },
        { option: 'math', type: 'boolean', description: 'KaTeX math nodes. Default true.' },
        { option: 'imageUpload', type: '(file: File) => Promise<string> | string', description: 'Upload images pasted, dropped or picked. Defaults to a data URL.' },
        { option: 'extensions', type: 'Extensions', description: 'Extra Tiptap extensions appended to the defaults.' },
        { option: 'locale', type: "'en' | 'zh-CN'", description: 'UI language for the built-in menus, toolbar and dialogs.' },
      ],
    },
    adapters: {
      title: 'Framework adapters',
      copy: 'The core is framework-agnostic. React, Vue 2 and Vue 3 adapters can share `createSevenEditorExtensions` and the same DOM-based features. Adapter packages are on the roadmap.',
    },
    platforms: {
      title: 'H5, iOS, Android & React Native',
      copy: 'SevenEditor is a DOM-based editor today, so the web core is the shared engine for every platform.',
      items: [
        { strong: 'H5 / mobile web:', text: ' touch-friendly block controls (tap a block), larger hit targets and a horizontally scrolling toolbar on narrow screens.' },
        { strong: 'iOS / Android:', text: ' embed the editor in WKWebView or Android WebView and bridge content with `getHTML()`, `getJSON()`, `getMarkdown()` and `setContent()` / `setMarkdown()`.' },
        { strong: 'React Native:', text: ' use react-native-webview with the same bridge. A native adapter sharing the ProseMirror schema and command layer is planned.' },
      ],
      limits: "Current limits: there is no fully native ProseMirror view yet, touch drag comes from the block action menu's move up/down actions, and hosts should handle safe-area insets and virtual-keyboard layout for their WebView.",
      bridge: 'The demo build also ships a standalone WebView bridge at `/webview/` for WKWebView, Android WebView and react-native-webview. It exposes `window.SevenEditorBridge.command(...)` and posts ready / change messages; reference hosts live in `examples/native/`.',
    },
    publishing: {
      title: 'Publishing',
      copy: 'Build with `npm run build`, then run `npm publish --access public` after logging in. The repository also includes GitHub Actions workflows for CI, GitHub Pages and publishing from a GitHub release.',
    },
  },
  playground: {
    title: 'SevenEditor Playground',
    editorAria: 'Editor',
    sourceInspectorAria: 'Source inspector',
    sourceFormatAria: 'Source format',
    sourceTextareaAria: 'Markdown source',
    readOnly: 'Read only',
    reset: 'Reset',
    metricsCharacters: 'Characters',
    metricsBlocks: 'Blocks',
    metricsMode: 'Mode',
    sourceStatusEditable: 'Markdown · editable',
    sourceStatusReadOnly: 'Markdown · read only',
    inspector: {
      title: 'Inspector',
    },
    statusReady: 'Ready',
    statusReadOnly: 'Read only',
    characterCount: (count: number) => `${count} character${count === 1 ? '' : 's'}`,
    initialContent: `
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
`,
    placeholder: 'Type "/" to insert blocks…',
  },
}

const zh: typeof en = {
  common: {
    docs: '文档',
    playground: 'Playground',
    github: 'GitHub',
    npm: 'npm',
    primaryNav: '主导航',
    docsSidebar: '文档导航',
    themeToDark: '切换到夜间模式',
    themeToLight: '切换到日间模式',
    languageLabel: 'EN',
    languageAria: '切换为英文',
    footerLicensed: 'MIT 许可证 · SevenEditor',
    copy: '复制',
    copied: '已复制',
    copyFallback: '按 ⌘C 复制',
  },
  landing: {
    navAria: '主导航',
    dotsAria: '页面分区',
    sectionLabels: ['SevenEditor 概览', '功能', '规格', '开始使用'],
    dotsLabels: ['前往第 1 屏', '前往第 2 屏', '前往第 3 屏', '前往第 4 屏'],
    hero: {
      eyebrow: '开源 · MIT',
      title: '面向 Web 的 Notion 风格编辑器内核。',
      copy: '斜杠命令、浮动工具栏、块拖拽、Markdown、代码、公式和 Mermaid 图表——基于 Tiptap，可直接用于 React、Vue 与原生应用。',
      playground: '打开 Playground',
      docs: '阅读文档',
      meta: '0.1.0 · npm install seven-editor',
      by: '作者',
      giant: 'seven',
      menu: {
        kicker: '斜杠菜单',
        heading: '标题',
        table: '表格',
        math: '公式',
        mermaid: '图表',
      },
      math: { kicker: 'KaTeX', caption: '行内与块级公式' },
      mermaid: { kicker: 'Mermaid', write: '编写', preview: '预览', publish: '发布' },
      code: { kicker: '代码' },
    },
    features: {
      eyebrow: '一个内核，全部能力',
      title: '让写作变得毫不费力。',
      p1: 'SevenEditor 把写作体验提炼到最必要的部分：安静的表面、快速的命令，以及符合直觉的块操作。',
      p2: '块编辑、斜杠命令、代码、公式和图表都放在同一个类型完整的内核中，写作时不会喧宾夺主。',
      button: '探索功能',
      imageAlt: 'SevenEditor Playground',
      giant: 'features',
    },
    specs: {
      eyebrow: '为扩展而生',
      title: '一个内核，适配所有端。',
      copy: '编辑器引擎与框架无关，并且类型完整。今天用于 Web 应用，明天用于 H5 页面、WebView 或未来的原生适配器，都可以复用同一套扩展。',
      faq: [
        {
          q: 'SevenEditor 是什么？',
          a: 'SevenEditor 是一个开源、框架无关、Notion 风格的富文本编辑器内核，基于 Tiptap。它内置斜杠命令、浮动工具栏、块编辑、Markdown、表格、代码高亮、KaTeX 公式和 Mermaid 图表。',
        },
        {
          q: 'SevenEditor 能用于 React 或 Vue 吗？',
          a: '可以。编辑器内核与框架无关，React 和 Vue 适配器共用同一套类型化扩展。',
        },
      ],
      button: '试试 Playground',
      blocks: '块',
      heading: '标题',
      table: '表格',
      math: '公式',
      codeKicker: 'TypeScript',
      list: [
        { label: 'Tiptap 内核', value: 'ProseMirror 文档模型' },
        { label: '输出格式', value: 'ESM + CJS + 类型声明' },
        { label: '适配器', value: 'React · Vue 2 / Vue 3' },
        { label: '扩展能力', value: 'KaTeX + Mermaid' },
        { label: '许可证', value: 'MIT 开源' },
        { label: '打包', value: '可 Tree-shake，Mermaid 懒加载' },
      ],
    },
    open: {
      eyebrow: '开源 · MIT',
      title: '开始使用 SevenEditor 构建。',
      copy: '安装包、挂载编辑器，然后带上你自己的界面。内核、工具栏和 Playground 全部采用 MIT 许可证。',
      playground: '打开 Playground',
      quickStart: '快速开始',
      install: 'npm install seven-editor',
      giant: 'open',
    },
  },
  docs: {
    title: '面向 Web 的 Notion 风格编辑器内核。',
    lead: 'SevenEditor 是一个基于 Tiptap 的框架无关富文本编辑器。它内置斜杠命令、浮动工具栏、拖拽块、Markdown、表格、代码高亮、Mermaid 图表和 KaTeX 公式，并为 React、Vue 适配器提供清晰的扩展 API。',
    badges: ['v0.1.0', 'MIT 许可证', 'TypeScript', '框架无关'],
    openPlayground: '打开 Playground',
    quickStartButton: '快速开始',
    sidebar: [
      {
        title: '开始使用',
        links: [
          { id: 'overview', label: '概览' },
          { id: 'quick-start', label: '快速开始' },
          { id: 'features', label: '功能' },
          { id: 'playground', label: 'Playground' },
        ],
      },
      {
        title: '指南',
        links: [
          { id: 'concepts', label: '核心概念' },
          { id: 'customize', label: '自定义' },
          { id: 'content', label: '代码、公式与 Mermaid' },
          { id: 'fonts', label: '字体' },
        ],
      },
      {
        title: '参考',
        links: [
          { id: 'api', label: 'API' },
          { id: 'adapters', label: '框架适配器' },
          { id: 'platforms', label: 'H5 与原生' },
          { id: 'publishing', label: '发布' },
        ],
      },
    ],
    community: '社区',
    quickStart: {
      title: '快速开始',
      copy: '安装包，然后把编辑器和工具栏挂载到任意页面。',
      callout: '**样式：** 默认样式表会在编辑器左侧预留约 26px 的间距，用于标题折叠按钮和块控件。',
    },
    features: {
      title: '功能',
      copy: '为高效的 Notion 风格写作体验提供所需的一切。',
      cards: [
        { icon: 'menu', title: '斜杠命令', description: '输入 `/` 插入标题、列表、表格、代码、公式、Mermaid 等。' },
        { icon: 'block', title: '块编辑', description: '悬停控件可添加块，拖拽排序并显示落点，打开块操作菜单。' },
        { icon: 'bold', title: '浮动工具栏', description: '选中文字即可快速设置格式、文字颜色、高亮颜色、链接和清除格式。' },
        { icon: 'file', title: 'Markdown', description: '通过 `tiptap-markdown` 解析与序列化 Markdown，支持表格和待办列表。' },
        { icon: 'code', title: '代码与 Mermaid', description: '代码块支持语法高亮、语言选择、复制反馈和 Mermaid 实时预览。' },
        { icon: 'type', title: '公式', description: '行内与块级 KaTeX 公式，可在页面内对话框中编辑。' },
        { icon: 'image', title: '图片', description: '从设备上传、粘贴或拖入文件、通过 URL 插入，并支持拖角缩放。' },
        { icon: 'table', title: '富内容', description: '可调表格、待办列表、可缩放图片、文字对齐、高亮、链接和可折叠标题。' },
        { icon: 'sliders', title: '可定制', description: '替换菜单、工具栏项、浮动工具栏按钮、块操作、拖拽行为和字体预设。' },
      ],
    },
    playground: {
      title: 'Playground',
      before: '编辑一份功能完整的文档，查看其 Markdown、HTML 或 JSON 源码并复制出来。',
      link: 'Playground',
      after: ' 使用的是已发布的包 API。',
      imageAlt: 'SevenEditor Playground',
    },
    concepts: {
      title: '核心概念',
      copy: '`createSevenEditor` 创建一个与框架无关的 Tiptap 编辑器。默认扩展集单独导出，因此 React、Vue 2 和 Vue 3 适配器可以复用。',
      callout: '引擎不依赖 React 或 Vue。斜杠菜单、浮动工具栏、块控件和代码块节点视图都是原生 DOM，可用于任何框架。',
    },
    customize: {
      title: '自定义',
      copy: '每个命令入口都由普通的 item 对象构成。保留默认值，只修改你的产品需要的部分。',
      after: '用 `createSevenToolbar(editor, container, { items })` 自定义工具栏，或者使用导出的 Tiptap 扩展和辅助工厂自行构建界面。',
    },
    content: {
      title: '代码、公式与 Mermaid',
      p1: '代码块使用 lowlight（highlight.js）支持常用语言、语言选择、复制按钮和 Mermaid 预览。Mermaid 在首次渲染时懒加载。',
      p2: '公式节点使用 KaTeX 渲染。启用公式时导入 `seven-editor/katex.css`，双击公式即可编辑。',
      callout: '**试一试：** 在 Playground 输入 `/`，然后选择行内公式、块级公式或 Mermaid 图表。',
    },
    fonts: {
      title: '字体',
      p1: '工具栏包含字体和字号控制。`SEVEN_EDITOR_FONTS` 只列出可免费商用的字体，并附带每个条目的许可证说明。SevenEditor 不打包字体文件；请自行加载你要提供的字体。',
      p2: '演示站通过 Fontsource 加载 Inter、Lora 和 JetBrains Mono（均为 SIL 开源字体许可证 1.1）。Roboto 和 Open Sans 使用 Apache 许可证 2.0。',
    },
    api: {
      title: 'API',
      copy: '`createSevenEditor` 接受 Tiptap 编辑器选项，以及：',
      headings: ['选项', '类型', '说明'],
      rows: [
        { option: 'element', type: 'HTMLElement', description: '必填的宿主元素。' },
        { option: 'content', type: 'string | JSONContent', description: '初始内容；字符串支持 Markdown 和 HTML。' },
        { option: 'placeholder', type: 'string', description: '空文本块的占位提示。' },
        { option: 'slashMenu', type: 'SlashMenuOptions | false', description: '斜杠命令菜单项和图片选择器。' },
        { option: 'blockControls', type: 'BlockControlsOptions | boolean', description: '悬停加号、拖拽手柄、插入项和块操作。' },
        { option: 'floatingToolbar', type: 'FloatingToolbarOptions | boolean', description: '浮动选区工具栏项。' },
        { option: 'headingFold', type: 'boolean', description: '可折叠标题，默认开启。' },
        { option: 'markdown', type: 'boolean', description: 'tiptap-markdown 集成，默认开启。' },
        { option: 'math', type: 'boolean', description: 'KaTeX 公式节点，默认开启。' },
        { option: 'imageUpload', type: '(file: File) => Promise<string> | string', description: '上传粘贴、拖入或选择的图片，默认转为 data URL。' },
        { option: 'extensions', type: 'Extensions', description: '追加到默认扩展之后的额外 Tiptap 扩展。' },
        { option: 'locale', type: "'en' | 'zh-CN'", description: '内置菜单、工具栏和对话框的界面语言。' },
      ],
    },
    adapters: {
      title: '框架适配器',
      copy: '内核与框架无关。React、Vue 2 和 Vue 3 适配器可以共享 `createSevenEditorExtensions` 以及同一套 DOM 功能。适配器包已在路线图中。',
    },
    platforms: {
      title: 'H5、iOS、Android 与 React Native',
      copy: 'SevenEditor 目前是一个基于 DOM 的编辑器，因此 Web 内核是各端共享的引擎。',
      items: [
        { strong: 'H5 / 移动 Web：', text: ' 触屏友好的块控件（点按块即可显示）、更大的触控目标，以及窄屏下横向滚动的单行工具栏。' },
        { strong: 'iOS / Android：', text: ' 将编辑器嵌入 WKWebView 或 Android WebView，通过 `getHTML()`、`getJSON()`、`getMarkdown()` 和 `setContent()` / `setMarkdown()` 桥接内容。' },
        { strong: 'React Native：', text: ' 使用 react-native-webview 和同一套桥接方式。共享 ProseMirror schema 与命令层的原生适配器已在计划中。' },
      ],
      limits: '当前限制：还没有完全原生的 ProseMirror 视图，触屏拖拽通过块操作菜单的上移/下移实现，宿主需要自行处理 WebView 的安全区和虚拟键盘布局。',
      bridge: '演示构建还提供独立的 WebView 桥接页 `/webview/`，用于 WKWebView、Android WebView 和 react-native-webview。它暴露 `window.SevenEditorBridge.command(...)`，并发送 ready / change 消息；参考宿主代码在 `examples/native/`。',
    },
    publishing: {
      title: '发布',
      copy: '运行 `npm run build` 构建，登录后执行 `npm publish --access public`。仓库还包含用于 CI、GitHub Pages 和从 GitHub Release 发布的 Actions 工作流。',
    },
  },
  playground: {
    title: 'SevenEditor Playground',
    editorAria: '编辑器',
    sourceInspectorAria: '源码检查器',
    sourceFormatAria: '源码格式',
    sourceTextareaAria: 'Markdown 源码',
    readOnly: '只读',
    reset: '重置',
    metricsCharacters: '字符数',
    metricsBlocks: '块数',
    metricsMode: '模式',
    sourceStatusEditable: 'Markdown · 可编辑',
    sourceStatusReadOnly: 'Markdown · 只读',
    inspector: {
      title: 'Inspector',
    },
    statusReady: '就绪',
    statusReadOnly: '只读',
    characterCount: (count: number) => `${count} 个字符`,
    initialContent: `
<h1>SevenEditor</h1>
<p>一个基于 <a href="https://tiptap.dev">Tiptap</a> 的 Notion 风格富文本编辑器内核。输入 <code>/</code> 插入内容，选中文字使用浮动工具栏，或悬停块进行拖拽。</p>
<img src="./cover.svg" alt="SevenEditor" />
<h2>一个内核，全部能力</h2>
<ul>
  <li><p>斜杠命令、浮动选区工具栏和悬停块控件</p></li>
  <li><p>拖拽块并显示落点，支持复制、上移、下移和删除</p></li>
  <li><p>Markdown、表格、待办列表、图片、彩色文字和高亮</p></li>
  <li><p>代码高亮、Mermaid 图表和 KaTeX 公式</p></li>
</ul>
<h2>试一试</h2>
<ul data-type="taskList">
  <li data-type="taskItem" data-checked="true"><label><input type="checkbox" checked="checked"><span></span></label><div><p>切换一个待办</p></div></li>
  <li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>输入 <code>/</code> 打开块菜单</p></div></li>
  <li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>从标题左侧的装订线收起这一节</p></div></li>
</ul>
<h2>字体与颜色</h2>
<p><span style="font-family: 'Inter Variable', Inter, ui-sans-serif, system-ui, sans-serif">Inter</span> · <span style="font-family: Lora, Georgia, 'Times New Roman', serif">Lora</span> · <span style="font-family: 'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, monospace">JetBrains Mono</span></p>
<p><span style="font-size: 20px">20px 文本</span> · <span style="color: #dc2626">红色文本</span> · <mark data-color="#fef08a" style="background-color: #fef08a; color: inherit">高亮文本</mark></p>
<h2>公式</h2>
<p>行内公式：<span data-type="math-inline" class="math-inline" data-katex="E = mc^2"></span>，下方是块级公式。</p>
<div data-type="math-block" class="math-block" data-katex="\\int_0^1 x^2 \\, dx = \\frac{1}{3}"></div>
<h2>Mermaid</h2>
<pre><code class="language-mermaid">graph TD
  A[编写] --> B[预览]
  B --> C[发布]</code></pre>
<h2>表格</h2>
<table>
  <tbody>
    <tr><th><p>功能</p></th><th><p>状态</p></th></tr>
    <tr><td><p>核心编辑器</p></td><td><p>已完成</p></td></tr>
    <tr><td><p>React 适配器</p></td><td><p>计划中</p></td></tr>
    <tr><td><p>Vue 2 / Vue 3 适配器</p></td><td><p>计划中</p></td></tr>
  </tbody>
</table>
<h2>代码块</h2>
<pre><code class="language-ts">import { createSevenEditor } from 'seven-editor'
import 'seven-editor/style.css'
const editor = createSevenEditor({
  element: document.querySelector('#editor')!,
  content: '&lt;p&gt;Hello, SevenEditor.&lt;/p&gt;',
})</code></pre>
<blockquote><p>框架无关内核，随时接入 React 与 Vue 适配器。</p></blockquote>
`,
    placeholder: '输入 "/" 插入内容…',
  },
}

export const siteCopy = { en, zh }
export type SiteCopy = typeof en
export const getCopy = (lang: Lang): SiteCopy => siteCopy[lang]

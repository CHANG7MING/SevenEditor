# SevenEditor

A framework-agnostic, Notion-style rich text editor core built on [Tiptap](https://tiptap.dev).

**Links:** [GitHub repository](https://github.com/CHANG7MING/SevenEditor) · [npm package (v0.1.0)](https://www.npmjs.com/package/seven-editor/v/0.1.0) · [Documentation](https://chang7ming.github.io/SevenEditor/docs/) · [Playground](https://chang7ming.github.io/SevenEditor/playground/)

SevenEditor ships the editor engine without a framework wrapper, so the same core can power
React and Vue 2 / Vue 3 adapters in the future. It includes a vanilla API, a documentation
site, a full-height playground and a publishable npm package. The demo site is a React 18 SPA
with prerendered pages, English / Chinese routes, dark mode and an Inspector that visualizes
the editor runtime.

![SevenEditor landing page](./docs/landing-preview.png)

![SevenEditor docs](./docs/docs-preview.png)

![SevenEditor playground](./docs/demo.png)

![SevenEditor inspector](./docs/inspector-preview.png)

## Features

- Slash command menu (`/`), floating selection toolbar with text/highlight color
  palettes, and hover block controls
- Drag-and-drop blocks with a drop indicator, duplicate / move / delete block actions
- Block `+` menu, collapsible headings, tables, task lists, images and text alignment
- Image upload via file picker, paste and drop, plus resize handles (data URL by default, custom uploader supported)
- Table operations menu: add/delete rows and columns, toggle header row, merge/split cells,
  delete table
- Formatting toolbar: undo/redo, block type, font family, font size, text color, highlight,
  bold, italic, underline, strikethrough, inline code, link, image, lists, quote, table,
  math formula and divider
- Syntax-highlighted code blocks (lowlight / highlight.js) with language selector, copy
  button and Mermaid previews
- Inline and block math with KaTeX, plus an edit dialog
- Markdown import/export via `tiptap-markdown`
- Four-section landing page, documentation site and full-height playground built as a React
  SPA with live Markdown / HTML / JSON source panels
- Editor **Inspector** tab: radial extension and command map with packages and groups, legend
  filters, search, list view, detail sheet and a boot replay timeline
- Standalone WebView bridge page at `/webview/` with a typed message API for
  WKWebView, Android WebView and `react-native-webview`
- Light and dark themes, driven by `data-theme` / `data-seven-theme` attributes
- English and Chinese demo routes plus a `locale` option for the built-in editor menus,
  toolbar and dialogs
- SEO and GEO: prerendered route HTML, canonical + hreflang links, Open Graph, JSON-LD
  (WebSite, Organization, Person, SoftwareApplication, SoftwareSourceCode, WebPage,
  BreadcrumbList and FAQPage), `sitemap.xml`, `robots.txt` and `llms.txt`
- Customizable slash menu items, floating toolbar items, block insert/action menus,
  drag behavior, toolbar items and commercial-use font presets
- Typed ESM + CommonJS output, stylesheet and KaTeX CSS included

## Install

```bash
npm install seven-editor
```

## Quick start

```ts
import { createSevenEditor, createSevenToolbar } from 'seven-editor'
import 'seven-editor/style.css'
import 'seven-editor/katex.css' // required when math is enabled (default)

const editor = createSevenEditor({
  element: document.querySelector('#editor')!,
  content: '<h1>Hello</h1><p>Type <code>/</code> to insert blocks.</p>',
  placeholder: 'Type "/" to insert blocks…',
  onUpdate: ({ editor }) => {
    console.log(editor.getHTML())
  },
})

createSevenToolbar(editor, document.querySelector('#toolbar')!)
```

The default `seven-editor` stylesheet expects the host element to have room for the heading
fold buttons and block controls in the left gutter (about 26px). The demo gives the editor
36px of horizontal padding.

## Options

`createSevenEditor` accepts the usual Tiptap `EditorOptions` (`content`, `editable`,
`autofocus`, `editorProps`, callbacks, ...) plus:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `element` | `HTMLElement` | required | Element that hosts the editor |
| `placeholder` | `string` | `Type "/" to insert blocks…` | Placeholder for empty text blocks |
| `slashMenu` | `SlashMenuOptions \| false` | `true` | Slash menu options, or `false` to disable it |
| `blockControls` | `BlockControlsOptions \| boolean` | `true` | Hover `+`, drag handle and block menu |
| `floatingToolbar` | `FloatingToolbarOptions \| boolean` | `true` | Floating selection toolbar |
| `headingFold` | `boolean` | `true` | Collapsible headings |
| `markdown` | `boolean` | `true` | Markdown extension |
| `math` | `boolean` | `true` | Inline / block KaTeX math |
| `imageUpload` | `(file: File) => Promise<string> \| string` | data URL | Upload function for pasted / dropped / picked images |
| `extensions` | `Extensions` | `[]` | Extra Tiptap extensions appended to the defaults |
| `locale` | `'en' \| 'zh-CN'` | `'en'` | UI language for built-in menus, toolbar and dialogs |

The package also exports `resolveSevenLocale` and `translateSevenEditorText` for custom items.
`createSevenToolbar` reads the editor locale automatically; pass `locale` in its options to
override it.


## Playground and docs

The demo is a React app. The landing, docs and playground are React routes; navigating between
them is client-side and does not reload CSS or the page. Every route is also prerendered to
static HTML at build time for search engines. The Vite dev server uses the same route
renderer and head metadata for known routes, so `npm run dev` also returns server-rendered
content for local SEO/GEO audits; the preview server serves the prebuilt files.

```bash
npm run dev
# landing:    http://localhost:5173/
# docs:       http://localhost:5173/docs/
# playground: http://localhost:5173/playground/
# 中文:       http://localhost:5173/zh/
# webview:    http://localhost:5173/webview/
```

The playground keeps the editor on the left and a source panel on the right with editable
Markdown plus HTML, JSON and **Inspector** views. It also includes read-only and reset
controls.

### Inspector

The Inspector tab is adapted from the [Milkdown playground inspector](https://milkdown.dev/playground).
It renders the editor runtime as a radial map: groups and packages on the rim, schema types
and commands as coloured nodes, core boot phases in the middle, and a replayable timeline at
the bottom. Search, family filters, a list view and a detail sheet are included.

The visual implementation follows the Milkdown playground; the data comes from SevenEditor's
own Tiptap extensions, commands and measured boot phases. See
[`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).

### Language

The editor accepts `locale: 'en' | 'zh-CN'`; built-in slash menu items, block actions,
toolbar labels, floating toolbar labels, math dialog, code block UI and image/link dialogs use
that language. The demo routes are `/` + `/docs/` + `/playground/` for English and `/zh/` +
`/zh/docs/` + `/zh/playground/` for Chinese. The playground passes the matching `locale` to
`createSevenEditor` and `createSevenToolbar`.

The demo source lives in [`demo/src`](./demo/src), and route SEO metadata lives in
[`demo/routes.json`](./demo/routes.json). `npm run build:demo` builds the client, an SSR
bundle, and runs [`scripts/prerender.mjs`](./scripts/prerender.mjs) to write route HTML,
`sitemap.xml`, `robots.txt`, `llms.txt` and `404.html` into `dist-demo`.

For the GitHub Pages project site the workflow sets `VITE_BASE=/SevenEditor/`; other hosts
can build with a different `VITE_BASE`.

## Dark theme

Set `data-seven-theme="dark"` on `<html>` for the floating menus, toolbar and dialogs. Set
`data-theme="dark"` on the editor host (or the `seven-editor` wrapper) for editor content:

```html
<html data-seven-theme="dark">
  <div id="editor" data-theme="dark"></div>
</html>
```

Calling `editor.setEditable(false)` or setting the host to read-only will disable the
toolbar buttons while keeping the content selectable.

## Image upload and tables

The image toolbar menu offers **Upload image** and **Image from URL**. Pasted and dropped
image files are inserted automatically. By default files become data URLs; pass
`imageUpload` to send them to your own storage:

```ts
const editor = createSevenEditor({
  element,
  imageUpload: async (file) => {
    const form = new FormData()
    form.append('file', file)
    const response = await fetch('/api/upload', { method: 'POST', body: form })
    return (await response.json()).url
  },
})
```

The toolbar **Table** menu adds and removes rows and columns, toggles header rows, merges or
splits cells and deletes tables. Images can be resized by dragging the corner handles.

## Markdown helpers

```ts
import { getMarkdown, setMarkdown } from 'seven-editor'

const markdown = getMarkdown(editor)
setMarkdown(editor, '# Replaced from Markdown')
```

## Custom menus, drag and floating toolbar

Every command surface is driven by plain item objects, so applications can keep the defaults
and change what they need.

```ts
import {
  createSevenEditor,
  createDefaultSlashItems,
  createDefaultFloatingToolbarItems,
} from 'seven-editor'

const editor = createSevenEditor({
  element,
  slashMenu: {
    items: createDefaultSlashItems({ includeMath: true }),
    requestImageUrl: () => pickOrUploadImage(),
  },
  floatingToolbar: {
    items: [
      ...createDefaultFloatingToolbarItems(),
      {
        title: 'Heading 2',
        icon: 'H2',
        command: (editor) => editor.chain().focus().setHeading({ level: 2 }).run(),
      },
    ],
  },
  blockControls: {
    drag: true,
    insertItems: createDefaultSlashItems(),
    actions: ({ defaultItems }) =>
      defaultItems.filter((item) => item.id !== 'delete'),
  },
})
```

- `slashMenu.items` and `blockControls.insertItems` use `SlashMenuItem`
  (`id`, `title`, `description`, `keywords`, `icon` HTML and `command({ editor, range })`).
- `floatingToolbar.items` use `FloatingToolbarItem` (`title`, `icon` HTML, `command`
  or `menuItems`, optional `isActive`, and `separatorBefore`).
  Each menu option is `{ id?, title, description?, icon?, command }`; the default color
  palettes use the same options as the main toolbar.
- `blockControls.actions` receives `{ editor, pos, node, defaultItems }`.
- `blockControls.drag: false` keeps the action menu but turns off dragging.
- `MenuPopup` and `openInputDialog` are exported for building additional custom menus.

## Toolbar and fonts

`createSevenToolbar` builds the default toolbar shown in the demo. Customize it by passing
your own item list to `items`; `createDefaultSevenToolbarItems` returns the defaults so you
can filter, reorder or extend them.

```ts
import {
  SEVEN_EDITOR_FONTS,
  SEVEN_EDITOR_FONT_SIZES,
  createDefaultSevenToolbarItems,
  createSevenToolbar,
} from 'seven-editor'

const items = createDefaultSevenToolbarItems({
  fonts: SEVEN_EDITOR_FONTS,
  fontSizes: SEVEN_EDITOR_FONT_SIZES,
})
createSevenToolbar(editor, toolbarElement, { items })
```

SevenEditor does not bundle font files; the toolbar writes a CSS `font-family` value.
`SEVEN_EDITOR_FONTS` only lists commercially usable families (SIL Open Font License 1.1,
Apache License 2.0 and system fonts) and records the license for each entry. Load whichever
families you offer in your app. The demo loads Inter, Lora and JetBrains Mono through
`@fontsource` (dev dependencies, all open licensed).

## Code blocks, Mermaid and math

- Code blocks use `lowlight` with highlight.js common languages, a language selector, copy
  feedback and line-friendly styling.
- A code block with language `mermaid` renders a diagram preview by default. Use the header
  button to switch between source and preview; Mermaid is loaded lazily on first render.
- Math nodes render with KaTeX. Import `seven-editor/katex.css` (or
  `katex/dist/katex.min.css`) when `math` is enabled. Double-click a formula to edit it.
- Use `/` → **Inline Math**, **Math Block** or **Mermaid Diagram** to insert them.

## Framework adapters

The editor engine does not depend on React or Vue. Adapters can reuse the shared extension set:

```ts
import { createSevenEditorExtensions } from 'seven-editor'
import { useEditor } from '@tiptap/react'

const editor = useEditor({
  extensions: createSevenEditorExtensions(),
  content: '<p>Hello</p>',
})
```

Attach the `seven-editor` class (or wrap the editor in a `.seven-editor` container) and import
`seven-editor/style.css` so the theme applies. The slash menu, floating toolbar, block
controls and code block node view are plain DOM and work with any framework.

React adapter, Vue 2 adapter and Vue 3 adapter packages are on the roadmap.

## H5, iOS, Android and React Native

SevenEditor is a DOM-based editor today, so the web core is the shared engine for every
platform. The demo build also ships a standalone bridge page at `/webview/`, with matching
host classes in [`examples/native`](./examples/native):

- **H5 / mobile web:** the default styles include touch-friendly block controls (tap a block
  to show `+` and the drag handle), larger hit targets on coarse pointers and a single
  horizontally scrolling toolbar row on narrow screens. The playground is usable at 390 px.
- **iOS / Android:** embed the editor in `WKWebView` or Android `WebView` and keep the native
  shell thin. Use `getHTML()`, `getJSON()`, `getMarkdown()` and `setContent()` /
  `setMarkdown()` as the bridge payload.
- **React Native:** use `react-native-webview` with the same bridge. A native React Native
  adapter that shares the ProseMirror schema and command layer is planned.
- **WebView bridge:** load `/webview/` in WKWebView, Android WebView or
  `react-native-webview`. It exposes `window.SevenEditorBridge.command(action, payload)` and
  posts `seven-editor:ready`, `seven-editor:change` and `seven-editor:response` messages.
  Query parameters set `locale`, `theme` and `readonly`. The protocol is documented in
  [`examples/native/README.md`](./examples/native/README.md).
- **Current limits:** this is a WebView adapter, not a native ProseMirror view; touch drag
  comes from the block action menu's move up/down actions, and hosts should handle safe-area
  insets and virtual-keyboard layout for their WebView.

## Development

```bash
npm install
npm run dev        # Vite demo at http://localhost:5173
npm run typecheck
npm test
npm run build      # library + demo
npm run build:lib
npm run build:demo # client build + SSR build + prerender
npm run preview
```

The library build outputs:

- `dist/seven-editor.js` (ESM)
- `dist/seven-editor.cjs` (CommonJS)
- `dist/index.d.ts`
- `dist/style.css`
- `dist/katex.css` and `dist/fonts/`

## Publishing to npm

1. Make sure the package name is available: `npm view seven-editor version`.
2. Log in locally: `npm login`.
3. Bump the version and build: `npm version patch && npm run build:lib`.
4. Publish: `npm publish --access public`.

The repository also includes a `Publish to npm` GitHub Actions workflow triggered by a GitHub
release. Add an `NPM_TOKEN` repository secret (or switch to npm trusted publishing) before
creating a release.

The demo is deployed to GitHub Pages by `.github/workflows/pages.yml` once the repository is
published on GitHub with Pages configured to use GitHub Actions.

## License

[MIT](./LICENSE)

Font notes: Inter, Lora, JetBrains Mono, Noto Sans SC, Noto Serif SC, Source Sans 3,
Merriweather, Playfair Display, LXGW WenKai, Fira Code are under the SIL Open Font License
1.1; Roboto and Open Sans are under the Apache License 2.0. SevenEditor ships no font files.

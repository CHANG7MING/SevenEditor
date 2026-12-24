# SevenEditor

A framework-agnostic, Notion-style rich text editor core built on [Tiptap](https://tiptap.dev).

SevenEditor ships the editor engine without a framework wrapper, so the same core can power
React and Vue 2 / Vue 3 adapters in the future. It includes a vanilla API, a Vite demo site
and a publishable npm package.

![SevenEditor demo](./docs/demo.png)

## Features

- Slash command menu (`/`), floating selection toolbar and hover block controls
- Drag-and-drop blocks with a drop indicator, duplicate / move / delete block actions
- Block `+` menu, collapsible headings, tables, task lists, images and text alignment
- Formatting toolbar: undo/redo, block type, font family, font size, text color, highlight,
  bold, italic, underline, strikethrough, inline code, link, image, lists, quote, table,
  math formula and divider
- Syntax-highlighted code blocks (lowlight / highlight.js) with language selector, copy
  button and Mermaid previews
- Inline and block math with KaTeX, plus an edit dialog
- Markdown import/export via `tiptap-markdown`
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
| `extensions` | `Extensions` | `[]` | Extra Tiptap extensions appended to the defaults |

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
- `floatingToolbar.items` use `FloatingToolbarItem` (`title`, `icon` HTML, `command`,
  optional `isActive`).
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

## Development

```bash
npm install
npm run dev        # Vite demo at http://localhost:5173
npm run typecheck
npm test
npm run build      # library + demo
npm run build:lib
npm run build:demo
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

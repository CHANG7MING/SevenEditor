# SevenEditor

A framework-agnostic, Notion-style rich text editor core built on [Tiptap](https://tiptap.dev).

SevenEditor ships the editor engine without a framework wrapper, so the same core can power
React and Vue 2 / Vue 3 adapters in the future. The first release includes a vanilla API, a
Vite demo site and a publishable npm package.

![SevenEditor demo](./docs/demo.png)

## Features

- Slash command menu (`/`) with headings, lists, task lists, quotes, code blocks, tables,
  dividers and images
- Markdown parsing and serialization via `tiptap-markdown`
- Collapsible headings (H1-H6)
- Resizable tables, task lists, images, links, highlights, text alignment
- Framework-agnostic core: `createSevenEditor` for vanilla apps and
  `createSevenEditorExtensions` for React / Vue adapters
- Typed ESM + CommonJS output, stylesheet included

## Install

```bash
npm install seven-editor
```

## Quick start

```ts
import { createSevenEditor } from 'seven-editor'
import 'seven-editor/style.css'

const editor = createSevenEditor({
  element: document.querySelector('#editor')!,
  content: '<h1>Hello</h1><p>Type <code>/</code> to insert blocks.</p>',
  placeholder: 'Type "/" to insert blocks…',
  onUpdate: ({ editor }) => {
    console.log(editor.getHTML())
  },
})
```

The default `seven-editor` stylesheet expects the host element to have room for the heading
fold buttons in the left gutter (about 26px). The demo gives the editor 36px of horizontal
padding.

## Options

`createSevenEditor` accepts the usual Tiptap `EditorOptions` (`content`, `editable`,
`autofocus`, `editorProps`, callbacks, ...) plus:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `element` | `HTMLElement` | required | Element that hosts the editor |
| `placeholder` | `string` | `Type "/" to insert blocks…` | Placeholder for empty text blocks |
| `slashMenu` | `SlashMenuOptions \| false` | `true` | Slash menu options, or `false` to disable it |
| `headingFold` | `boolean` | `true` | Collapsible headings |
| `markdown` | `boolean` | `true` | Markdown extension |
| `extensions` | `Extensions` | `[]` | Extra Tiptap extensions appended to the defaults |

## Markdown helpers

```ts
import { getMarkdown, setMarkdown } from 'seven-editor'

const markdown = getMarkdown(editor)
setMarkdown(editor, '# Replaced from Markdown')
```

## Slash menu

Replace the built-in items or customize image picking:

```ts
import { createSevenEditor, createDefaultSlashItems } from 'seven-editor'

const editor = createSevenEditor({
  element: document.querySelector('#editor')!,
  slashMenu: {
    items: createDefaultSlashItems({
      requestImageUrl: () => 'https://example.com/cover.png',
    }),
    requestImageUrl: async () => {
      const file = await pickFile()
      return uploadFile(file)
    },
  },
})
```

Each item has `id`, `title`, `description`, `keywords`, `icon` (raw HTML) and a
`command({ editor, range })` function.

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

Attach the `seven-editor` class (or import the stylesheet and wrap the editor in a
`.seven-editor` container) so the theme applies. The slash menu and heading folding are plain
DOM and work with any framework.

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

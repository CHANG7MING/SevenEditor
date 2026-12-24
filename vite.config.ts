import { defineConfig } from 'vite'

/**
 * Library build: `seven-editor.js` (ESM) + `seven-editor.cjs` (CommonJS).
 * Tiptap packages stay external so consumers can share/dedupe them.
 * The stylesheet is copied to dist/style.css by scripts/copy-styles.mjs.
 */
export default defineConfig({
  build: {
    lib: {
      entry: 'src/index.ts',
      name: 'SevenEditor',
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'seven-editor.js' : 'seven-editor.cjs'),
    },
    rollupOptions: {
      external: (id) =>
        id === 'tiptap-markdown' ||
        id.startsWith('@tiptap/') ||
        id.startsWith('prosemirror-'),
    },
    emptyOutDir: true,
    sourcemap: true,
    target: 'es2019',
  },
})

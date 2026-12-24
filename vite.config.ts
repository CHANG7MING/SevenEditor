import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

const pkg = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf-8'),
) as { dependencies?: Record<string, string> }
const externalDependencies = Object.keys(pkg.dependencies ?? {})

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
        id.startsWith('prosemirror-') ||
        externalDependencies.some((dep) => id === dep || id.startsWith(`${dep}/`)),
    },
    emptyOutDir: true,
    sourcemap: true,
    target: 'es2019',
  },
})

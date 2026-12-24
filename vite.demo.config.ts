import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  root: 'demo',
  base: './',
  build: {
    outDir: '../dist-demo',
    emptyOutDir: true,
    target: 'es2019',
    rollupOptions: {
      input: {
        index: fileURLToPath(new URL('./demo/index.html', import.meta.url)),
        docs: fileURLToPath(new URL('./demo/docs.html', import.meta.url)),
        playground: fileURLToPath(new URL('./demo/playground.html', import.meta.url)),
      },
    },
  },
})

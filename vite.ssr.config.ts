import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  root: fileURLToPath(new URL('./demo', import.meta.url)),
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: fileURLToPath(new URL('./dist-demo-server', import.meta.url)),
    emptyOutDir: true,
    target: 'node18',
  },
})

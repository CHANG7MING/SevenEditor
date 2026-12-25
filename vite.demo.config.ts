import { defineConfig, type Connect } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
import { devSsr } from './scripts/dev-ssr'

const cleanRoutes = ['/docs', '/playground', '/zh', '/zh/docs', '/zh/playground', '/webview']

const trailingSlash = () => {
  const middleware: Connect.NextHandleFunction = (req, res, next) => {
    const originalUrl = req.url || '/'
    const [pathname, query] = originalUrl.split('?')
    const base = (process.env.VITE_BASE || '/').replace(/\/+$/, '') || ''
    const route = pathname.startsWith(base) ? pathname.slice(base.length) || '/' : pathname
    if (cleanRoutes.includes(route)) {
      res.statusCode = 302
      res.setHeader('Location', `${pathname}/${query ? `?${query}` : ''}`)
      res.end()
      return
    }
    next()
  }
  return {
    name: 'seven-clean-routes',
    configureServer(server: { middlewares: Connect.Server }) {
      server.middlewares.use(middleware)
    },
    configurePreviewServer(server: { middlewares: Connect.Server }) {
      server.middlewares.use(middleware)
    },
  }
}

export default defineConfig({
  root: fileURLToPath(new URL('./demo', import.meta.url)),
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss(), trailingSlash(), devSsr()],
  build: {
    outDir: fileURLToPath(new URL('./dist-demo', import.meta.url)),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: fileURLToPath(new URL('./demo/index.html', import.meta.url)),
        webview: fileURLToPath(new URL('./demo/webview/index.html', import.meta.url)),
      },
    },
  },
})

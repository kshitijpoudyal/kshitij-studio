import { defineConfig, type Connect, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// /v2 is a second site with its own page and styles. Every address under it opens v2/index.html,
// as the rewrite in vercel.json does once deployed.
const toV2: Connect.NextHandleFunction = (req, _res, next) => {
  if (/^\/v2(\/[^.]*)?(\?.*)?$/.test(req.url ?? '')) req.url = '/v2/index.html'
  next()
}
const v2: Plugin = {
  name: 'v2-pages',
  configureServer: (server) => void server.middlewares.use(toV2),
  configurePreviewServer: (server) => void server.middlewares.use(toV2),
}

export default defineConfig({
  plugins: [react(), v2],
  base: '/',
  build: { rollupOptions: { input: { main: 'index.html', v2: 'v2/index.html' } } },
})

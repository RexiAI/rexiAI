import react from '@vitejs/plugin-react'
import { loadEnv, type Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

import { resolveFunnelRequestUrl } from './src/funnel/routes.ts'
import { injectLegalName } from './vite.legal-html.ts'

function funnelRouteMiddleware(req: { url?: string }, _res: unknown, next: () => void): void {
  if (typeof req.url === 'string') {
    const mapped = resolveFunnelRequestUrl(req.url)
    if (mapped) {
      req.url = mapped
    }
  }
  next()
}

function funnelRoutesPlugin(): Plugin {
  return {
    name: 'funnel-routes',
    configureServer(server) {
      server.middlewares.use(funnelRouteMiddleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(funnelRouteMiddleware)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    funnelRoutesPlugin(),
    {
      name: 'legal-name-html',
      transformIndexHtml: {
        order: 'pre',
        handler: (html, ctx) =>
          injectLegalName(html, {
            ...loadEnv(ctx.server?.config.mode ?? 'production', process.cwd(), 'VITE_'),
            ...process.env,
          }),
      },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        index: 'index.html',
        quiz: 'quiz.html',
        resultado: 'resultado.html',
        gracias: 'gracias.html',
      },
    },
  },
  server: {
    proxy: {
      // Local dev: forward /api/* to scripts/dev-api-server.mjs (run it on :3000
      // with `npx -y tsx scripts/dev-api-server.mjs`). In production Vercel serves
      // these as serverless functions; the proxy mirrors that under `vite dev`.
      // changeOrigin:false keeps Host=localhost:5173 and x-forwarded-proto:http,
      // so the handlers build success/cancel URLs against the SPA origin and
      // Stripe's post-payment redirect lands on the Vite success/cancel view.
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: false,
        headers: { 'x-forwarded-proto': 'http' },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/__tests__/setup.ts'],
    exclude: ['node_modules', '.standards/**', 'dist/**', '.opencode/**', '.stryker-tmp/**'],
  },
})

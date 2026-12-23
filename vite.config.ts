import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

declare const process: { env: Record<string, string | undefined> }

function devOverlayEntry(): Plugin {
  return {
    name: 'sketcha-dev-overlay-entry',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.originalUrl === '/' || req.originalUrl === '/index.html') {
          res.statusCode = 302
          res.setHeader('Location', '/overlay/')
          res.end()
          return
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), devOverlayEntry()],
  optimizeDeps: {
    exclude: ['@tldraw/assets'],
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV ?? 'production'),
  },
  build: {
    outDir: 'extension/overlay',
    emptyOutDir: true,
    lib: {
      entry: 'overlay/src/main.tsx',
      name: 'SketchaOverlay',
      formats: ['iife'],
      fileName: () => 'overlay.js',
    },
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
  },
})

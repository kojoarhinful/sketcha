import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

declare const process: { env: Record<string, string | undefined> }

export default defineConfig({
  plugins: [react()],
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

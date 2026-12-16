import { defineConfig } from 'vitest/config'
import { existsSync } from 'node:fs'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  define: {
    'import.meta.env.APEX_MODEL': existsSync('public/local/p1.glb'),
    'import.meta.env.APEX_PHOTOS':
      existsSync('public/local/cluster.webp') && existsSync('public/local/cabin.jpg'),
  },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 820,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/build/')) return 'three'
        },
      },
    },
  },
  test: { include: ['tests/**/*.test.ts'] },
})

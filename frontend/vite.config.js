import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Resolve System against Material's own major version in mixed MUI installs.
const require = createRequire(import.meta.url)
const material = createRequire(require.resolve('@mui/material'))
const systemDir = dirname(material.resolve('@mui/system/package.json'))

export default defineConfig({
  resolve: { alias: { '@mui/system': join(systemDir, 'esm') } },
  // Limit simultaneous file reads on synced Windows workspaces.
  build: { rollupOptions: { maxParallelFileOps: 24 } },
  plugins: [tailwindcss(),react()],
  server: {
    host: true,
    port: 5173,
    watch: {
      usePolling: true,
    },
  },
})

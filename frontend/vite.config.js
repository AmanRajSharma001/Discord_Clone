import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const runtimeFile = path.resolve(__dirname, '../.dev-runtime.json')

function resolveBackendTarget() {
  if (process.env.VITE_BACKEND_URL) {
    return process.env.VITE_BACKEND_URL.replace(/\/+$/, '')
  }

  try {
    if (fs.existsSync(runtimeFile)) {
      const data = JSON.parse(fs.readFileSync(runtimeFile, 'utf-8'))
      if (data?.service === 'discord-clone-backend' && data?.backendUrl) {
        return String(data.backendUrl).replace(/\/+$/, '')
      }
    }
  } catch {
    // Ignore invalid runtime metadata and fall back to default.
  }

  return 'http://127.0.0.1:8000'
}

const backendTarget = resolveBackendTarget()
const frontendPort = Number(process.env.VITE_FRONTEND_PORT) || 5173

export default defineConfig({
  plugins: [tailwindcss(), react()],
  server: {
    port: frontendPort,
    strictPort: false,
    proxy: {
      '/api': {
        target: backendTarget,
        changeOrigin: true,
        ws: true, // Preserves compatibility for future WebSocket integration
        rewrite: (reqPath) => reqPath.replace(/^\/api/, ''),
        configure: (proxy) => {
          proxy.on('error', (_err, _req, res) => {
            if (res && !res.headersSent && typeof res.writeHead === 'function') {
              res.writeHead(502, { 'Content-Type': 'application/json' })
              res.end(
                JSON.stringify({
                  detail: 'Discord Clone backend is unreachable through the development proxy.',
                })
              )
            }
          })
        },
      },
    },
  },
})

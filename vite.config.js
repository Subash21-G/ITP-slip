import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const DATA_FILE = path.resolve('data/payroll.json')

// Saves employees and slips to data/payroll.json so they live on this computer, not in one browser.
function fileStore(req, res, next) {
  if (req.url !== '/api/data') return next()
  if (req.method === 'GET') {
    res.setHeader('Content-Type', 'application/json')
    return res.end(fs.existsSync(DATA_FILE) ? fs.readFileSync(DATA_FILE) : 'null')
  }
  if (req.method !== 'PUT') return next()
  let body = ''
  req.on('data', (chunk) => { body += chunk })
  req.on('end', () => {
    let data
    try { data = JSON.parse(body) } catch { data = null }
    if (!Array.isArray(data?.employees) || !Array.isArray(data?.slips)) {
      res.statusCode = 400
      return res.end('Expected { employees: [], slips: [] }')
    }
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true })
    // Write to a temp file then rename, so a crash mid-write can't leave a half-written file.
    fs.writeFileSync(DATA_FILE + '.tmp', JSON.stringify(data, null, 2))
    fs.renameSync(DATA_FILE + '.tmp', DATA_FILE)
    res.end('ok')
  })
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'file-store',
      configureServer: (server) => { server.middlewares.use(fileStore) },
      configurePreviewServer: (server) => { server.middlewares.use(fileStore) },
    },
  ],
  server: { watch: { ignored: ['**/data/**'] } },
})

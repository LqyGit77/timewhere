/**
 * HTTPS server using CA-signed cert for mobile PWA.
 * Serves the built dist/ folder and makes ca.crt available for download.
 * Usage: node scripts/serve-trusted.mjs [port]
 */
import { createServer } from 'https'
import { readFileSync, existsSync } from 'fs'
import { join, extname, dirname } from 'path'
import { fileURLToPath } from 'url'

const PORT = parseInt(process.argv[2] || '5190')
const HOST = '0.0.0.0'
const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..', 'dist')
const CERT_DIR = join(__dirname, '..', 'certs')

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.crt': 'application/x-x509-ca-cert',
}

// Also make sure CA cert exists in dist for easy download via browser
try {
  const caDest = join(ROOT, 'ca.crt')
  if (!existsSync(caDest)) {
    const fs = await import('fs')
    fs.copyFileSync(join(CERT_DIR, 'ca.crt'), caDest)
  }
} catch {}

const server = createServer(
  {
    key: readFileSync(join(CERT_DIR, 'server.key')),
    cert: readFileSync(join(CERT_DIR, 'server.crt')),
  },
  (req, res) => {
    let url = req.url || '/'
    if (url === '/') url = '/index.html'

    const filePath = join(ROOT, url)

    try {
      if (!existsSync(filePath)) {
        const idx = readFileSync(join(ROOT, 'index.html'))
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(idx)
        return
      }

      const ext = extname(filePath).toLowerCase()
      const contentType = MIME[ext] || 'text/plain; charset=utf-8'
      const content = readFileSync(filePath)

      res.writeHead(200, { 'Content-Type': contentType })
      res.end(content)
    } catch {
      res.writeHead(500)
      res.end('Internal Server Error')
    }
  }
)

server.listen(PORT, HOST, () => {
  console.log(`\n  HTTPS PWA server running:\n`)
  console.log(`  URL:  https://192.168.0.102:${PORT}`)
  console.log(`  CA:   https://192.168.0.102:${PORT}/ca.crt (download to phone)\n`)
  console.log(`  === Phone setup (once): ===`)
  console.log(`  1. Open https://192.168.0.102:${PORT}/ca.crt in Chrome`)
  console.log(`  2. Download the CA cert file`)
  console.log(`  3. Go to Settings > Security > Install from storage`)
  console.log(`  4. Select the downloaded ca.crt`)
  console.log(`  5. After installing, open https://192.168.0.102:${PORT}`)
  console.log(`  6. Chrome will show the PWA install prompt!\n`)
})

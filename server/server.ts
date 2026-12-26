/** Serves the built app. No dependencies: Node 24+ only. Nothing about the player is ever sent here. */
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { ServerResponse } from 'node:http'
import { networkInterfaces } from 'node:os'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const DIST = fileURLToPath(new URL('../dist', import.meta.url))
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.webmanifest': 'application/manifest+json',
}

export function createApp() {
  const fail = (res: ServerResponse, code: number, error: string) => {
    res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' })
    res.end(JSON.stringify({ error }))
  }
  return createServer(async (req, res) => {
    res.setHeader('x-content-type-options', 'nosniff')
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') return fail(res, 405, 'Method not allowed')
      const { pathname } = new URL(req.url ?? '/', 'http://x')
      const file = normalize(join(DIST, decodeURIComponent(pathname === '/' ? '/index.html' : pathname)))
      if (!file.startsWith(DIST + sep)) return fail(res, 404, 'Not found')
      const data = await readFile(file).catch(() => null)
      if (!data) return fail(res, 404, 'Not found')
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
      res.end(data)
    } catch (e) {
      if (e instanceof URIError) return fail(res, 400, e.message)
      console.error(e)
      if (!res.headersSent) fail(res, 500, 'Something broke on the server.')
      else res.end()
    }
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 8787)
  createApp().listen(port, () => {
    console.log(`Learn To Grow is running:\n  this computer   http://localhost:${port}`)
    for (const n of Object.values(networkInterfaces()).flat()) if (n?.family === 'IPv4' && !n.internal) console.log(`  phone on Wi-Fi  http://${n.address}:${port}`)
  })
}

import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
const mime = {
  html: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
  woff2: 'font/woff2',
  svg: 'image/svg+xml',
}
createServer(async (req, res) => {
  const path = req.url.split('?')[0].slice(1) || 'index.html'
  const type = mime[path.split('.').pop()]
  try {
    if (!type || !/^[a-z0-9-]+\.[a-z0-9]+$/.test(path)) throw Error()
    const data = await readFile(new URL(path, import.meta.url))
    res.writeHead(200, { 'Content-Type': type })
    res.end(data)
  } catch {
    res.writeHead(404)
    res.end()
  }
}).listen(4319, '127.0.0.1', () => console.log('http://127.0.0.1:4319'))

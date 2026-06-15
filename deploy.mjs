import handler from 'serve-handler'
import http from 'http'
import localtunnel from 'localtunnel'
import { writeFileSync } from 'fs'

const server = http.createServer((req, res) => {
  return handler(req, res, { public: 'dist', rewrites: [{ source: '**', destination: '/index.html' }] })
})

server.listen(3000, async () => {
  const tunnel = await localtunnel({ port: 3000 })
  const url = tunnel.url
  writeFileSync('public-url.txt', url)
  console.log('\n========== 公开访问地址 ==========')
  console.log(url)
  console.log('==================================\n')
})

server.on('error', (err) => {
  console.error('服务启动失败:', err)
})

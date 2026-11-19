import assert from 'node:assert/strict'
import http from 'node:http'
import test from 'node:test'
import { createServer } from 'vite'
import config from '../vite.config.js'

test('development API proxy preserves the browser origin, host port, token and rewritten path', async t => {
  const backend = http.createServer((request, response) => {
    response.setHeader('Content-Type', 'application/json')
    response.end(JSON.stringify({ host: request.headers.host, origin: request.headers.origin, token: request.headers['x-csrftoken'], path: request.url }))
  })
  await new Promise(resolve => backend.listen(0, '127.0.0.1', resolve))
  t.after(() => new Promise(resolve => backend.close(resolve)))
  const target = `http://127.0.0.1:${backend.address().port}`
  const proxy = Object.fromEntries(Object.entries(config.server.proxy).map(([path, options]) => [path, { ...options, target }]))
  const vite = await createServer({ ...config, configFile: false, logLevel: 'silent', server: { ...config.server, host: '127.0.0.1', port: 0, proxy } })
  t.after(() => vite.close())
  await vite.listen()
  const port = vite.httpServer.address().port
  const origin = `http://127.0.0.1:${port}`
  const result = await new Promise((resolve, reject) => {
    const request = http.request(`${origin}/api/users/avatar/`, { method: 'POST', headers: { Origin: origin, 'X-CSRFToken': 'test-token' } }, response => {
      let data = ''
      response.on('data', chunk => { data += chunk })
      response.on('end', () => resolve(JSON.parse(data)))
    })
    request.on('error', reject)
    request.end()
  })
  assert.deepEqual(result, { host: `127.0.0.1:${port}`, origin, token: 'test-token', path: '/users/avatar/' })
})

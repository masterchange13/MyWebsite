import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'

const source = fs.readFileSync(new URL('../src/api/userApi.js', import.meta.url), 'utf8')
function apiFixture() {
  const calls = []
  const request = Object.assign((config) => { calls.push(config); return Promise.resolve({ code: 200 }) }, {
    get: (url, config) => { calls.push({ url, ...config }); return Promise.resolve({ code: 200 }) },
    post: (url, data, config) => { calls.push({ url, data, ...config }); return Promise.resolve({ code: 200 }) },
  })
  const code = source.replace(/^import request from .*$/m, '').replace('export const userApi', 'const userApi')
  return { calls, api: new Function('request', code + '\nreturn userApi')(request) }
}

test('registration availability lookup sends username while profile lookup retains id', async () => {
  const { api, calls } = apiFixture()
  await api.getUserDetail({ username: 'new-user' })
  await api.getUserDetail({ id: 15 })
  assert.equal(calls[0].params.username, 'new-user')
  assert.equal(calls[1].params.id, 15)
})

test('auth requests delegate business error messages to their forms', async () => {
  const { api, calls } = apiFixture()
  await api.login({ username: 'reader', password: 'test-password' })
  await api.register({ username: 'new-reader', email: 'reader@example.test', password: 'test-password' })
  assert.equal(calls[0].silentError, true)
  assert.equal(calls[1].silentError, true)
})

test('public registration lookup only requests username availability', async () => {
  const { api, calls } = apiFixture()
  await api.checkUsername('new-reader')
  assert.equal(calls[0].url, '/users/check-username/')
  assert.deepEqual(calls[0].params, { username: 'new-reader' })
})

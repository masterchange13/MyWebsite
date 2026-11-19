import assert from 'node:assert/strict'
import test from 'node:test'
import { createRouter, createMemoryHistory } from 'vue-router'
import { createSessionGuard, safeReturnPath, loginLocation } from '../src/utils/authGuard.js'

test('all functional pages require a real server session, regardless of cached username', async () => {
  let checks = 0, cleared = 0
  const guard = createSessionGuard({ fetchUser: async () => { checks++; throw { response: { status: 401 } } }, acceptUser: () => assert.fail('must not trust cached identity'), clearUser: () => cleared++ })
  for (const path of ['/profile/5', '/navigator', '/getDocument', '/music', '/plugins', '/siteSettings', '/calligraphy']) {
    assert.deepEqual(await guard({ path, fullPath: path }), loginLocation(path))
  }
  assert.equal(checks, 7)
  assert.equal(cleared, 7)
  assert.equal(await guard({ path: '/' }), true)
  assert.equal(await guard({ path: '/register' }), true)
  assert.equal(checks, 7)
})

test('protected routes are not entered while the session is being checked', async () => {
  let resolve, accepted
  const component = { render() {} }
  const router = createRouter({ history: createMemoryHistory(), routes: ['/', '/register', '/profile/5'].map(path => ({ path, component })) })
  router.beforeEach(createSessionGuard({ fetchUser: () => new Promise(done => { resolve = done }), acceptUser: user => { accepted = user }, clearUser() {} }))
  await router.push('/')
  const navigation = router.push('/profile/5?tab=avatar')
  await new Promise(done => setTimeout(done, 0))
  assert.equal(router.currentRoute.value.path, '/')
  resolve({ code: 200, data: { username: 'server-reader' } })
  await navigation
  assert.equal(accepted.username, 'server-reader')
  assert.equal(router.currentRoute.value.fullPath, '/profile/5?tab=avatar')
})

test('expired and unavailable sessions cannot render a protected route', async () => {
  const guard = createSessionGuard({ fetchUser: async () => { throw Error('offline') }, acceptUser() {}, clearUser() {} })
  assert.equal((await guard({ path: '/chat', fullPath: '/chat' })).query.auth, 'unavailable')
})

test('return paths preserve internal destinations and reject external or login loops', () => {
  assert.equal(safeReturnPath('/profile/5?tab=avatar'), '/profile/5?tab=avatar')
  for (const value of [undefined, ['//evil.test'], 'https://evil.test', '//evil.test', '/\\evil.test', '/register', '/', '/\n/evil.test']) assert.equal(safeReturnPath(value), '/navigator')
})

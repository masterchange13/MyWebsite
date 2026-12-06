import assert from 'node:assert/strict'
import test from 'node:test'
import { createSessionGuard, isPublicPage, loginLocation, safeReturnPath } from '../src/utils/authGuard.js'
import { managementReturnPath, managementSections, editablePayload } from '../src/utils/management.js'

test('management access uses the fresh server role and ordinary users are denied', async () => {
  let advanced = false
  const guard = createSessionGuard({ fetchUser: async () => ({ code: 200, data: { username: 'reader', is_advanced: advanced } }), acceptUser() {}, clearUser() {} })
  const route = { path: '/manage/users', fullPath: '/manage/users', meta: { requiresAdvanced: true } }
  assert.equal((await guard(route)).path, '/manage/login')
  advanced = true
  assert.equal(await guard(route), true)
  advanced = false
  assert.equal((await guard(route)).query.denied, '1')
})

test('management login is public but all management destinations retain the dedicated login', () => {
  assert.equal(isPublicPage('/manage/login'), true)
  assert.equal(isPublicPage('/manage/users'), false)
  assert.equal(loginLocation('/manage/users').path, '/manage/login')
  assert.equal(safeReturnPath('/manage/login'), '/navigator')
  for (const section of managementSections) assert.equal(managementReturnPath(section.path), section.path)
  for (const value of ['//evil.test', 'https://evil.test', '/manage/login', '/navigator', '/manage/unknown', ['/manage']]) assert.equal(managementReturnPath(value), '/manage')
})

test('record payloads do not send readonly identifiers or unchanged passwords', () => {
  const schema = { fields: [{ key: 'username', create_only: true }, { key: 'email' }, { key: 'new_password', type: 'password' }] }
  const form = { id: 1, username: 'reader', email: 'new@example.test', new_password: '', is_superuser: true }
  assert.deepEqual(editablePayload(schema, form, true), { email: 'new@example.test' })
  form.new_password = 'new-password'
  assert.deepEqual(editablePayload(schema, form, false), { username: 'reader', email: 'new@example.test', new_password: 'new-password' })
})

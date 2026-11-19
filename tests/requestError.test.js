import assert from 'node:assert/strict'
import test from 'node:test'
import { getErrorMessage } from '../src/utils/requestError.js'

function failure(status, data = {}, url = '/users/login/') {
  return { response: { status, data }, config: { url }, message: `Request failed with status code ${status}` }
}

test('login and duplicate-registration errors explain the corrective action', () => {
  assert.equal(getErrorMessage(failure(400, { message: '用户名或密码错误' })), '账号或密码不正确，请检查后重试。')
  assert.equal(getErrorMessage(failure(409, { message: '用户名已存在' })), '这个用户名已经被使用，请换一个。')
  assert.match(getErrorMessage(failure(409, { message: '邮箱已存在' })), /邮箱已经注册/)
  assert.match(getErrorMessage(failure(400, { message: '缺少用户名或密码' })), /填写账号和密码/)
})

test('every supported HTTP error has a readable fallback without numeric codes', () => {
  for (const status of [400, 401, 403, 404, 405, 408, 409, 413, 422, 429, 500, 502, 503, 504]) {
    const message = getErrorMessage(failure(status, {}, '/file/upload/'))
    assert.match(message, /[\u3400-\u9fff]/u)
    assert.equal(message.includes(String(status)), false)
    assert.equal(message.includes('Request failed'), false)
  }
})

test('actionable backend messages are preserved and CSRF errors suggest refresh', () => {
  assert.equal(getErrorMessage(failure(403, { message: '该工具仅限高级用户使用。' })), '该工具仅限高级用户使用。')
  assert.match(getErrorMessage(failure(403, { error: 'csrf_failed' })), /刷新页面/)
  assert.equal(getErrorMessage(failure(403, { error: 'csrf_failed', reason_code: 'origin_mismatch', message: '访问地址不匹配，请检查代理配置。' })), '访问地址不匹配，请检查代理配置。')
})

test('raw HTML, SQL errors, numeric-only messages and protocol messages stay out of UI', () => {
  for (const payload of ['<html>proxy failed</html>', { message: 400 }, { message: '409 Conflict' }, { message: 'OperationalError: Unknown column users.password' }]) {
    assert.equal(getErrorMessage(failure(500, payload)), '服务器处理失败，请稍后重试。')
  }
})

test('network and timeout errors have separate suggestions', () => {
  assert.match(getErrorMessage({ code: 'ERR_NETWORK', request: {} }), /网络连接失败/)
  assert.match(getErrorMessage({ code: 'ECONNABORTED' }), /请求超时/)
  assert.equal(getErrorMessage({ code: 'ERR_CANCELED' }), '操作已取消。')
})

test('business errors also work when returned in a successful HTTP response', () => {
  assert.match(getErrorMessage({ response: { data: { code: 409 } }, config: { url: '/users/register/' } }), /用户名和邮箱/)
  assert.match(getErrorMessage({ response: { data: { code: 400, message: 'Invalid credentials' } } }), /账号或密码不正确/)
})

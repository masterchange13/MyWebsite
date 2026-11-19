import { t, locale, isUiMessage } from '../i18n/index.js'
const knownMessages = {
  '用户名或密码错误': '账号或密码不正确，请检查后重试。',
  '缺少用户名或密码': '请填写账号和密码后再登录。',
  '用户名已存在': '这个用户名已经被使用，请换一个。',
  '邮箱已存在': '这个邮箱已经注册，可以直接登录或使用其他邮箱。',
  '缺少必填字段': '请完整填写必填信息后再提交。',
  '未登录': '请先登录后再操作。',
  'Invalid credentials': '账号或密码不正确，请检查后重试。',
  'Authentication credentials were not provided.': '请先登录后再操作。',
}

function readableMessage(value) {
  if (typeof value !== 'string') return ''
  const message = value.trim()
  if (knownMessages[message]) return knownMessages[message]
  if (!message || message.length > 400 || /^\d{3}\b/.test(message)) return ''
  if (/<[^>]+>|Traceback|OperationalError|ProgrammingError|IntegrityError|SQLSTATE|Unknown column|AxiosError|Request failed with status code|\b(?:SELECT|INSERT|UPDATE|DELETE)\s/i.test(message)) return ''
  // Untranslated protocol errors should fall back to the Chinese status message.
  return /[\u3400-\u9fff]/u.test(message) || isUiMessage(message) ? message : ''
}

function resolveErrorMessage(error, fallback = '操作未完成，请稍后重试。') {
  const raw = error?.response?.data
  const data = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const status = Number(error?.response?.status ?? data.code)
  const login = String(error?.config?.url || '').includes('/users/login')
  const register = String(error?.config?.url || '').includes('/users/register')
  if (data.error === 'csrf_failed') {
    return readableMessage(data.message) || '页面验证已失效，请刷新页面后重新提交。'
  }
  for (const value of [data.message, data.msg, data.detail, data.error]) {
    const message = readableMessage(value)
    if (message) return message
  }
  if (error?.code === 'ERR_CANCELED') return '操作已取消。'
  if (['ECONNABORTED', 'ETIMEDOUT'].includes(error?.code)) return '请求超时，请检查网络后重试。'
  if (status === 400) return login ? '登录信息不正确，请检查账号和密码。' : '提交的信息不完整或格式不正确，请检查后重试。'
  if (status === 401) return login ? '账号或密码不正确，请检查后重试。' : '登录已过期，请重新登录。'
  if (status === 403) return '当前账号没有操作权限，请联系管理员。'
  if (status === 404) return '要访问的内容不存在或已被删除。'
  if (status === 405) return '当前操作暂不支持，请刷新页面后重试。'
  if (status === 408 || status === 504) return '服务响应超时，请稍后重试。'
  if (status === 409) return register ? '账号信息已被使用，请检查用户名和邮箱。' : '内容已重复或发生变化，请刷新后重试。'
  if (status === 413) return '上传的文件太大，请压缩或选择更小的文件。'
  if (status === 422) return '填写的信息不符合要求，请检查后重新提交。'
  if (status === 429) return '操作太频繁，请稍等片刻再试。'
  if (status === 502 || status === 503) return '服务暂时不可用，请稍后重试。'
  if (status >= 500) return '服务器处理失败，请稍后重试。'
  if (error?.code === 'ERR_NETWORK' || (error?.request && !error?.response)) return '网络连接失败，请检查网络后重试。'
  return readableMessage(error?.message) || fallback
}

export function getErrorMessage(error, fallback) {
  const message = t(resolveErrorMessage(error, fallback))
  return locale.value === 'en' && /[\u3400-\u9fff]/u.test(message) ? t('操作未完成，请稍后重试。') : message
}

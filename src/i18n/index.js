import { ref } from 'vue'
import english from './en.json' assert { type: 'json' }
import chinese from './zh-CN.json' assert { type: 'json' }

export const locale = ref('zh-CN')
const reverseEnglish = Object.fromEntries(Object.entries(english).map(([source, value]) => [value, source]))
export function isUiMessage(value) { return Object.hasOwn(english, value) || Object.hasOwn(chinese, value) || Object.hasOwn(reverseEnglish, value) }
export function setLocale(value) {
  locale.value = value === 'en' ? 'en' : 'zh-CN'
  if (typeof document !== 'undefined') document.documentElement.lang = locale.value
}
export function t(source, parameters = []) {
  if (typeof source !== 'string') return source ?? ''
  const own = dictionary => Object.hasOwn(dictionary, source) ? dictionary[source] : undefined
  const text = locale.value === 'en' ? (own(english) ?? source) : (own(chinese) ?? own(reverseEnglish) ?? source)
  return text.replace(/\{(\w+)\}/g, (match, key) => parameters && Object.hasOwn(parameters, key) && parameters[key] != null ? String(parameters[key]) : match)
}

// Only authored UI/lesson metadata uses this proxy. User content is never passed here.
export function localizeData(data) {
  const cache = new WeakMap()
  const wrap = value => {
    if (typeof value === 'string') return t(value)
    if (!value || typeof value !== 'object') return value
    if (!cache.has(value)) cache.set(value, new Proxy(value, { get(target, key, receiver) { return wrap(Reflect.get(target, key, receiver)) } }))
    return cache.get(value)
  }
  return wrap(data)
}

export function formatDate(value, options) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString(locale.value, options)
}

export function translateServerMessage(source) {
  if (typeof source !== 'string') return source
  const message = t(source)
  return locale.value === 'en' && /[\u3400-\u9fff]/u.test(message) ? t('操作未完成，请稍后重试。') : message
}

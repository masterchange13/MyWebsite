import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import { createPinia, defineStore, setActivePinia } from 'pinia'
import { locale, setLocale } from '../src/i18n/index.js'

function storeFor(request) {
  setActivePinia(createPinia())
  const source = fs.readFileSync(new URL('../src/stores/languageStore.js', import.meta.url), 'utf8').replace(/^import .*$/gm, '').replace('export const useLanguageStore', 'const useLanguageStore')
  return new Function('defineStore', 'request', 'locale', 'setLocale', source + '\nreturn useLanguageStore()')(defineStore, request, locale, setLocale)
}

test('a language change is applied only after it has been saved by the backend', async () => {
  setLocale('zh-CN')
  let resolve, payload
  const store = storeFor({ post: (_url, data) => { payload = data; return new Promise(done => { resolve = done }) } })
  const operation = store.change('en')
  assert.equal(store.saving, true)
  assert.equal(locale.value, 'zh-CN')
  assert.deepEqual(payload, { language: 'en' })
  resolve({ data: { language: 'en', saved_to_account: true } })
  await operation
  assert.equal(locale.value, 'en')
  assert.equal(store.savedToAccount, true)
})

test('failed writes keep the current language and can be retried', async () => {
  setLocale('zh-CN')
  let fail = true
  const store = storeFor({ post: async () => { if (fail) throw Error('offline'); return { data: { language: 'en', saved_to_account: true } } } })
  await store.change('en')
  assert.equal(locale.value, 'zh-CN')
  assert.ok(store.error)
  fail = false
  await store.retry()
  assert.equal(locale.value, 'en')
  assert.equal(store.error, '')
})

test('a late save response from the previous account cannot override the new account', async () => {
  setLocale('zh-CN')
  let resolve
  const store = storeFor({ post: () => new Promise(done => { resolve = done }), get: async () => ({ data: { language: 'zh-CN', saved_to_account: true } }) })
  const oldSave = store.change('en')
  await store.load()
  resolve({ data: { language: 'en', saved_to_account: true } })
  await oldSave
  assert.equal(locale.value, 'zh-CN')
  assert.equal(store.pendingLanguage, '')
})

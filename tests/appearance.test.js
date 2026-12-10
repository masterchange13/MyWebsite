import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import { createPinia, defineStore, setActivePinia } from 'pinia'
import { ref, computed, watch, nextTick, effectScope } from 'vue'
import { normalizeAppearance, appearanceVars, selectAppearanceTheme, appearancePalette, sameAppearancePalette, selectSavedAppearanceTheme } from '../src/utils/appearance.js'
import { getOrderedTopLevelMenu, defaultWebsiteSettings, defaultSubmenuOrders, defaultTopLevelOrder, normalizeOrder, themeMap } from '../src/utils/siteSettings.js'
import { themeOptions, densityOptions, surfaceStyleOptions, cornerStyleOptions, fontScaleOptions } from '../src/utils/siteSettings.js'

function pageFor(store, context) {
  let guard, confirmations = 0
  const source = fs.readFileSync(new URL('../src/Components/PersonalAppearance.vue', import.meta.url), 'utf8').match(/<script setup>([\s\S]*?)<\/script>/)[1].replace(/^import .*$/gm, '')
  const scope = effectScope(); context.after(() => scope.stop())
  const dependencies = { ref, computed, watch, nextTick, onMounted() {}, onBeforeUnmount() {}, onBeforeRouteLeave(fn) { guard = fn },
    ElMessage: { success() {} }, ElMessageBox: { confirm: async () => { confirmations++ } }, t: value => value,
    useAppearanceStore: () => store, useWebsiteSettingsStore: () => ({ loaded: true, globalAppearance: normalizeAppearance() }), useUserStore: () => ({ user: { name: 'reader' } }),
    isPublicPage: path => path === '/', normalizeAppearance, appearanceVars, selectAppearanceTheme, sameAppearancePalette, selectSavedAppearanceTheme,
    themeOptions, densityOptions, surfaceStyleOptions, cornerStyleOptions, fontScaleOptions }
  const page = scope.run(() => new Function('dependencies', `const {${Object.keys(dependencies).join(',')}} = dependencies;\n${source}\nreturn { form, dirty, selectTheme, selectSavedTheme };`)(dependencies))
  return { ...page, leave: to => guard(to), confirmations: () => confirmations }
}

function storeFor(appearanceApi) {
  setActivePinia(createPinia())
  const source = fs.readFileSync(new URL('../src/stores/appearanceStore.js', import.meta.url), 'utf8').replace(/^import .*$/gm, '').replace('export const useAppearanceStore', 'const useAppearanceStore')
  return new Function('defineStore', 'appearanceApi', 'normalizeAppearance', 'getErrorMessage', source + '\nreturn useAppearanceStore()')(defineStore, appearanceApi, normalizeAppearance, () => 'Readable error')
}

test('appearance only accepts known presets and validated hex values', () => {
  const safe = normalizeAppearance({ theme: '__proto__', accent_color: 'red;display:none', text_color: '#AABBCC', show_petals: 'false' })
  assert.equal(safe.theme, 'cyber'); assert.equal(safe.accent_color, ''); assert.equal(safe.text_color, '#aabbcc'); assert.equal(safe.show_petals, true)
  const dark = appearanceVars({ background_color: '#000000' }), light = appearanceVars({ background_color: '#ffffff' })
  assert.notEqual(dark['--app-text-main'], light['--app-text-main'])
  assert.equal(appearanceVars({ accent_color: '#112233' })['--app-accent'], '#112233')
  assert.notEqual(appearanceVars({})['--app-accent'], '#112233')
  const menu = getOrderedTopLevelMenu(['tools', 'blog'], {})
  assert.equal(menu.find(entry => entry.id === 'appearance').path, '/appearance')
})

test('selecting a preset after custom colors restores its visible palette and preserves reading preferences', async () => {
  const custom = normalizeAppearance({ theme: 'ice', accent_color: '#123456', background_color: '#223344', text_color: '#abcdef', density: 'spacious', surface_style: 'outline', corner_style: 'rounded', font_scale: 'large', show_petals: false })
  const switched = selectAppearanceTheme(custom, 'forest')
  const colors = appearanceVars(switched)
  assert.equal(colors['--app-accent'], themeMap.forest.vars['--app-accent'])
  assert.equal(colors['--app-shell-bg'], themeMap.forest.vars['--app-shell-bg'])
  assert.equal(colors['--app-text-main'], themeMap.forest.vars['--app-text-main'])
  assert.equal(colors['--el-color-primary'], themeMap.forest.vars['--app-accent'])
  for (const key of ['density', 'surface_style', 'corner_style', 'font_scale', 'show_petals']) assert.equal(switched[key], custom[key])
  let saved = custom
  const store = storeFor({ get: async () => ({ data: { settings: saved, version: 1 } }), save: async settings => { saved = settings; return { data: { settings, version: 2 } } } })
  await store.load('reader'); await store.persist(switched); await store.load('reader')
  assert.equal(appearanceVars(store.settings)['--app-shell-bg'], themeMap.forest.vars['--app-shell-bg'])
  assert.equal(appearanceVars(custom)['--app-accent'], '#123456')
})

test('reselecting the current theme restores its colors and later custom edits still work', () => {
  const restored = selectAppearanceTheme(normalizeAppearance({ theme: 'ice', accent_color: '#123456', background_color: '#223344', text_color: '#abcdef' }), 'ice')
  assert.equal(appearanceVars(restored)['--app-accent'], themeMap.ice.vars['--app-accent'])
  assert.equal(appearanceVars(restored)['--app-shell-bg'], themeMap.ice.vars['--app-shell-bg'])
  assert.equal(appearanceVars({ ...restored, accent_color: '#445566' })['--app-accent'], '#445566')
})

test('saving uses the server version and commits only successful responses', async () => {
  let rejectSave = false, payload
  const store = storeFor({ get: async () => ({ data: { settings: {}, version: 2 } }), save: async (settings, version) => { payload = { settings, version }; if (rejectSave) throw Error('offline'); return { data: { settings, version: 3 } } } })
  await store.load('reader')
  store.preview = normalizeAppearance({ theme: 'ice' })
  rejectSave = true
  assert.equal(await store.persist(store.preview), false); assert.equal(store.settings, null); assert.equal(store.version, 2); assert.equal(store.preview.theme, 'ice')
  rejectSave = false
  assert.equal(await store.persist(store.preview), true)
  assert.equal(payload.version, 2); assert.equal(store.settings.theme, 'ice'); assert.equal(store.version, 3); assert.equal(store.preview, null)
})

test('account switches discard previews and ignore late load and save responses', async () => {
  let resolveOldLoad, resolveOldSave, call = 0
  const store = storeFor({ get: async () => ++call === 1 ? await new Promise(resolve => { resolveOldLoad = resolve }) : { data: { settings: normalizeAppearance({ theme: 'forest' }), version: 5 } }, save: () => new Promise(resolve => { resolveOldSave = resolve }) })
  const oldLoad = store.load('first')
  await store.load('second')
  resolveOldLoad({ data: { settings: normalizeAppearance({ theme: 'ice' }), version: 1 } }); await oldLoad
  assert.equal(store.settings.theme, 'forest')
  const oldSave = store.persist(normalizeAppearance({ theme: 'berry' }))
  store.preview = normalizeAppearance({ theme: 'cyber' })
  await store.load('third')
  resolveOldSave({ data: { settings: normalizeAppearance({ theme: 'berry' }), version: 6 } }); await oldSave
  assert.equal(store.settings.theme, 'forest'); assert.equal(store.owner, 'third'); assert.equal(store.saving, false); assert.equal(store.preview, null)
  await store.load(''); assert.equal(store.settings, null); assert.equal(store.ready, false)
})

test('reset follows site defaults and retains the returned version', async () => {
  const store = storeFor({ get: async () => ({ data: { settings: normalizeAppearance({ theme: 'ice' }), version: 1 } }), reset: async version => { assert.equal(version, 1); return { data: { settings: {}, version: 2 } } } })
  await store.load('reader')
  assert.equal(await store.persist(null, true), true)
  assert.equal(store.settings, null); assert.equal(store.version, 2)
})

test('late global settings loads preserve the personal override and clearing restores all colors', async () => {
  setActivePinia(createPinia())
  const properties = new Map(), root = { style: { setProperty: (key, value) => properties.set(key, value) }, dataset: {} }
  let source = fs.readFileSync(new URL('../src/stores/websiteSettingsStore.js', import.meta.url), 'utf8')
  source = source.slice(source.indexOf('const applyVars')).replace('export const useWebsiteSettingsStore', 'const useWebsiteSettingsStore')
  const websiteApi = { getSettings: async () => ({ code: 200, data: { theme: 'aurora' } }) }
  const store = new Function('defineStore', 'websiteSettingsApi', 'normalizeAppearance', 'appearanceVars', 'defaultWebsiteSettings', 'defaultSubmenuOrders', 'defaultTopLevelOrder', 'normalizeOrder', 'themeMap', 'document', source + '\nreturn useWebsiteSettingsStore()')(defineStore, websiteApi, normalizeAppearance, appearanceVars, defaultWebsiteSettings, defaultSubmenuOrders, defaultTopLevelOrder, normalizeOrder, themeMap, { documentElement: root })
  store.appearanceOverride = normalizeAppearance({ theme: 'ice', accent_color: '#123456', background_color: '#000000', font_scale: 'large' })
  await store.loadSettings()
  assert.equal(root.dataset.theme, 'ice'); assert.equal(properties.get('--app-accent'), '#123456'); assert.equal(properties.get('--el-color-primary'), '#123456')
  assert.equal(properties.get('--el-font-size-base'), '15.12px')
  store.appearanceOverride = null; store.applyAppearance()
  assert.equal(root.dataset.theme, 'aurora'); assert.equal(properties.get('--app-accent'), themeMap.aurora.vars['--app-accent'])
  assert.equal(properties.get('--app-surface-strong'), themeMap.aurora.vars['--app-surface-strong'])
})

test('saved theme selection restores its palette without replacing reading preferences', () => {
  const original = normalizeAppearance({ theme: 'ice', accent_color: '#112233', background_color: '#223344', text_color: '#abcdef' })
  const current = normalizeAppearance({ theme: 'forest', density: 'spacious', font_scale: 'large', show_petals: false })
  const selected = selectSavedAppearanceTheme(current, appearancePalette(original))
  assert.equal(sameAppearancePalette(original, selected), true)
  assert.equal(appearanceVars(selected)['--app-accent'], '#112233')
  assert.equal(selected.density, 'spacious'); assert.equal(selected.font_scale, 'large'); assert.equal(selected.show_petals, false)
})

test('theme library is refreshed after saving and deleting, and cleared when accounts change', async () => {
  const settings = normalizeAppearance({ accent_color: '#123456' })
  const theme = { id: 5, name: 'Ocean', palette: appearancePalette(settings) }
  let receivedName
  const store = storeFor({
    get: async () => ({ data: { settings: {}, version: 0, themes: [] } }),
    save: async (value, version, name) => { receivedName = name; return { data: { settings: value, version: 1, themes: [theme] } } },
    removeTheme: async (id, version) => { assert.equal(id, 5); assert.equal(version, 1); return { data: { settings, version: 2, themes: [] } } },
  })
  await store.load('reader'); await store.persist(settings, false, 'Ocean')
  assert.equal(receivedName, 'Ocean'); assert.equal(store.themes[0].name, 'Ocean')
  await store.removeTheme(5)
  assert.equal(store.themes.length, 0); assert.equal(store.settings.accent_color, '#123456')
  store.themes = [theme]; await store.load('another-reader'); assert.equal(store.themes.length, 0)
})

test('preset clicks preview immediately, save automatically and leave without a confirmation', async context => {
  let resolveSave, payload
  const initial = normalizeAppearance({ theme: 'cyber' })
  const store = storeFor({ get: async () => ({ data: { settings: initial, version: 1, themes: [] } }), save: (settings, version) => { payload = { settings, version }; return new Promise(resolve => { resolveSave = resolve }) } })
  await store.load('reader')
  const page = pageFor(store, context)
  const switching = page.selectTheme('forest')
  assert.equal(store.preview.theme, 'forest'); assert.equal(page.dirty.value, false)
  const leaving = page.leave({ path: '/research' })
  resolveSave({ data: { settings: payload.settings, version: 2, themes: [] } })
  await switching
  assert.equal(await leaving, true); assert.equal(page.confirmations(), 0)
  assert.equal(store.settings.theme, 'forest'); assert.equal(page.dirty.value, false); assert.equal(store.preview, null)
})

test('personal theme clicks preserve unsaved reading edits without silently saving them', async context => {
  let saved
  const initial = normalizeAppearance()
  const store = storeFor({ get: async () => ({ data: { settings: initial, version: 1, themes: [] } }), save: async settings => { saved = settings; return { data: { settings, version: 2, themes: [] } } } })
  await store.load('reader')
  const page = pageFor(store, context)
  page.form.value.density = 'spacious'
  await page.selectSavedTheme({ palette: { theme: 'ice', accent_color: '#123456', background_color: '', text_color: '' } })
  assert.equal(saved.accent_color, '#123456'); assert.equal(saved.density, initial.density)
  assert.equal(page.form.value.density, 'spacious'); assert.equal(page.dirty.value, true); assert.equal(page.confirmations(), 0)
})

test('failed automatic theme switches restore the previous appearance and show the save error', async context => {
  const initial = normalizeAppearance({ theme: 'cyber' })
  const store = storeFor({ get: async () => ({ data: { settings: initial, version: 1, themes: [] } }), save: async () => { throw Error('offline') } })
  await store.load('reader')
  const page = pageFor(store, context)
  await page.selectTheme('forest')
  assert.equal(page.form.value.theme, 'cyber'); assert.equal(store.settings.theme, 'cyber')
  assert.equal(page.dirty.value, false); assert.equal(store.preview, null); assert.ok(store.error)
})

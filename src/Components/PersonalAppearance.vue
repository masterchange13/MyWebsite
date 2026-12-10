<template>
  <section class="appearance-page">
    <header class="appearance-heading"><div><span>{{ $t('打造自己的阅读空间') }}</span><h1>{{ $t('个性化样式') }}</h1><p>{{ $t('点击主题即可切换并自动保存；自定义配色与阅读选项调整后再手动保存。') }}</p></div><LanguageSwitcher /></header>
    <p v-if="personal.error" class="appearance-error" role="alert">{{ personal.error }} <button type="button" :disabled="personal.saving" @click="reload">{{ $t('重新加载') }}</button></p>
    <p v-if="!initialized" role="status">{{ personal.loading || !website.loaded ? $t('加载中...') : $t('尚未加载个人样式，请重试。') }}</p>
    <form v-else @submit.prevent="save">
      <fieldset :disabled="personal.saving" class="appearance-fields">
        <section class="appearance-panel"><h2>{{ $t('选择主题') }}</h2><p class="appearance-note">{{ $t('点击预设主题会恢复该主题的完整配色，其他布局和阅读设置保持不变。') }}</p><div class="appearance-themes"><button v-for="theme in themeOptions" :key="theme.id" type="button" :class="{ selected: !hasCustomColors && form.theme === theme.id }" :aria-pressed="!hasCustomColors && form.theme === theme.id" @click="selectTheme(theme.id)"><span class="theme-swatches"><i v-for="shade in theme.preview" :key="shade" :style="{ background: shade }" /></span><strong>{{ theme.name }}</strong><small>{{ theme.description }}</small></button></div></section>
        <section class="appearance-panel"><h2>{{ $t('我的主题') }}</h2><p class="appearance-note">{{ $t('保存过的配色会保留在这里，点击即可切换并自动保存。') }}</p><p v-if="!personal.themes.length" class="appearance-note">{{ $t('还没有个人主题，自定义配色后点击保存即可创建。') }}</p><div v-else class="appearance-themes saved-themes"><article v-for="theme in personal.themes" :key="theme.id"><button type="button" :class="{ selected: selectedPersonalTheme?.id === theme.id }" :aria-pressed="selectedPersonalTheme?.id === theme.id" @click="selectSavedTheme(theme)"><span class="theme-swatches"><i v-for="(shade, index) in themeSwatches(theme.palette)" :key="index" :style="{ background: shade }" /></span><strong>{{ theme.name }}</strong></button><button type="button" class="delete-theme" :aria-label="$t('删除主题“{0}”', [theme.name])" @click="deleteTheme(theme)">{{ $t('删除') }}</button></article></div></section>
        <section class="appearance-panel"><h2>{{ $t('布局与阅读') }}</h2><div class="appearance-grid"><label v-for="group in optionGroups" :key="group.key">{{ $t(group.label) }}<select v-model="form[group.key]"><option v-for="option in group.options" :key="option.id" :value="option.id">{{ option.name }}</option></select></label></div><label class="motion-option"><input v-model="form.show_petals" type="checkbox" />{{ $t('启用背景花瓣动效') }}</label></section>
        <section class="appearance-panel"><h2>{{ $t('自定义配色') }}</h2><p class="appearance-note">{{ $t('留空使用主题配色；仅修改背景时，文字会自动选择深色或浅色。') }}</p><button type="button" @click="selectTheme(form.theme)">{{ $t('恢复当前主题配色') }}</button><div class="appearance-grid colors-grid"><label v-for="item in colorFields" :key="item.key">{{ $t(item.label) }}<span class="color-inputs"><input type="color" :value="form[item.key] || defaultColor(item.key)" :aria-label="$t(item.label)" @input="form[item.key] = $event.target.value" /><input v-model="form[item.key]" type="text" maxlength="7" pattern="#[0-9a-fA-F]{6}" placeholder="#336699" :aria-label="$t('十六进制颜色值')" /><button type="button" @click="form[item.key] = ''">{{ $t('清除') }}</button></span></label></div></section>
        <section v-if="createsTheme" class="appearance-panel"><h2>{{ $t('保存为新主题') }}</h2><p class="appearance-note">{{ $t('点击保存个人样式时，这套配色会作为新主题加入“我的主题”。') }}</p><label>{{ $t('主题名称（可选）') }}<input v-model="themeName" type="text" maxlength="60" :placeholder="nextThemeName" /></label></section>
        <section class="appearance-panel appearance-preview"><span>{{ $t('实时预览') }}</span><h2>{{ $t('让学习与创作更舒适') }}</h2><p>{{ $t('这里展示当前配色和文字效果。修改仅作用于你的账号，网站标题和导航顺序由管理员维护。') }}</p><button type="button" class="preview-button" @click="testPreview">{{ $t('示例按钮') }}</button><p v-if="previewClicks" role="status">{{ $t('示例按钮已点击 {0} 次', [previewClicks]) }}</p></section>
      </fieldset>
      <footer class="appearance-actions"><p aria-live="polite">{{ $t(switchingTheme ? '正在切换主题…' : dirty ? '预览中，尚未保存' : personal.settings ? '当前使用已保存的个人样式' : '当前跟随站点默认样式') }}</p><div><button type="button" :disabled="personal.saving" @click="restoreDefaults">{{ $t('跟随站点默认') }}</button><button type="button" :disabled="personal.saving || !dirty" @click="syncForm">{{ $t('取消预览') }}</button><button class="save-appearance" type="submit" :disabled="personal.saving || (!dirty && !createsTheme)">{{ $t(personal.saving ? '正在保存…' : '保存个人样式') }}</button></div></footer>
    </form>
  </section>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { t } from '@/i18n'
import { useAppearanceStore } from '@/stores/appearanceStore'
import { useWebsiteSettingsStore } from '@/stores/websiteSettingsStore'
import { useUserStore } from '@/stores/userStore'
import { isPublicPage } from '@/utils/authGuard'
import { normalizeAppearance, appearanceVars, selectAppearanceTheme, sameAppearancePalette, selectSavedAppearanceTheme } from '@/utils/appearance'
import { themeOptions, densityOptions, surfaceStyleOptions, cornerStyleOptions, fontScaleOptions } from '@/utils/siteSettings'

const personal = useAppearanceStore(), website = useWebsiteSettingsStore(), user = useUserStore()
const form = ref(normalizeAppearance()), baseline = ref(''), initialized = ref(false)
const themeName = ref(''), previewClicks = ref(0)
const switchingTheme = ref(false)
let themeSwitchTask = null
const hasCustomColors = computed(() => ['accent_color', 'background_color', 'text_color'].some(key => normalizeAppearance(form.value)[key]))
const selectedPersonalTheme = computed(() => personal.themes.find(theme => sameAppearancePalette(form.value, theme.palette)))
const createsTheme = computed(() => hasCustomColors.value && !selectedPersonalTheme.value)
const dirty = computed(() => initialized.value && JSON.stringify(form.value) !== baseline.value)
const nextThemeName = computed(() => {
  let number = 1
  while (personal.themes.some(theme => theme.name === t('我的主题 {0}', [number]))) number++
  return t('我的主题 {0}', [number])
})
const optionGroups = [
  { key: 'density', label: '布局密度', options: densityOptions }, { key: 'surface_style', label: '面板风格', options: surfaceStyleOptions },
  { key: 'corner_style', label: '圆角风格', options: cornerStyleOptions }, { key: 'font_scale', label: '字体大小', options: fontScaleOptions },
]
const colorFields = [{ key: 'accent_color', label: '强调色' }, { key: 'background_color', label: '背景色' }, { key: 'text_color', label: '文字颜色' }]
function selectTheme(themeId) { return switchTheme(selectAppearanceTheme(form.value, themeId)) }
function selectSavedTheme(theme) { return switchTheme(theme.palette) }
function switchTheme(palette) {
  if (!initialized.value || personal.saving || switchingTheme.value) return
  themeSwitchTask = persistThemeSelection(palette)
  return themeSwitchTask
}
async function persistThemeSelection(palette) {
  const generation = personal.generation
  const previous = { form: normalizeAppearance(form.value), baseline: baseline.value, name: themeName.value }
  const saved = normalizeAppearance(personal.settings || website.globalAppearance)
  const next = selectSavedAppearanceTheme(saved, palette)
  const draft = selectSavedAppearanceTheme(previous.form, palette)
  switchingTheme.value = true
  baseline.value = JSON.stringify(next)
  themeName.value = ''; form.value = draft
  personal.preview = draft
  try {
    const success = JSON.stringify(saved) === JSON.stringify(next) || await personal.persist(next)
    if (generation !== personal.generation) return
    if (success) {
      baseline.value = JSON.stringify(normalizeAppearance(personal.settings || next))
      form.value = draft
      ElMessage.success(t('主题已切换并保存。'))
    } else {
      baseline.value = previous.baseline; themeName.value = previous.name; form.value = previous.form
    }
    personal.preview = dirty.value ? normalizeAppearance(form.value) : null
  } finally {
    await nextTick()
    switchingTheme.value = false
  }
}
function themeSwatches(palette) { const vars = appearanceVars(palette); return ['--app-accent', '--cyber-bg-1', '--app-text-main'].map(key => vars[key]) }
function testPreview() { previewClicks.value++; ElMessage.success(t('按钮已响应，可继续调整配色。')) }
function defaultColor(key) {
  const vars = appearanceVars(form.value)
  const value = vars[({ accent_color: '--app-accent', background_color: '--cyber-bg-1', text_color: '--app-text-main' })[key]]
  return /^#[\da-f]{6}$/i.test(value) ? value : '#336699'
}
function syncForm() {
  initialized.value = false
  form.value = normalizeAppearance(personal.settings || website.globalAppearance)
  baseline.value = JSON.stringify(form.value); themeName.value = ''; personal.preview = null; initialized.value = true
}
watch(() => [personal.ready, website.loaded, personal.settings], () => {
  if (personal.ready && website.loaded) { if (!switchingTheme.value) syncForm() }
  else { initialized.value = false; personal.preview = null }
}, { immediate: true })
watch(form, () => { if (initialized.value) personal.preview = dirty.value ? normalizeAppearance(form.value) : null }, { deep: true, flush: 'sync' })
async function save() {
  if (!dirty.value && !createsTheme.value) return
  const creating = createsTheme.value
  if (await personal.persist(form.value, false, creating ? themeName.value.trim() || nextThemeName.value : '')) { syncForm(); ElMessage.success(t(creating ? '个人主题已保存，可在“我的主题”中再次选择。' : '个人样式已保存。')) }
}
async function deleteTheme(theme) {
  if (!await confirmDiscard()) return
  try {
    await ElMessageBox.confirm(t('确定删除个人主题“{0}”吗？当前使用的配色会保留。', [theme.name]), t('删除确认'), { confirmButtonText: t('确定删除'), cancelButtonText: t('取消'), type: 'warning' })
    if (await personal.removeTheme(theme.id)) { syncForm(); ElMessage.success(t('个人主题已删除。')) }
  } catch { /* User dismissed the confirmation. */ }
}
async function confirmDiscard() {
  if (personal.saving) return false
  if (!dirty.value) return true
  try { await ElMessageBox.confirm(t('样式尚未保存，确定放弃预览吗？'), t('提示'), { confirmButtonText: t('放弃修改'), cancelButtonText: t('继续编辑'), type: 'warning' }); return true } catch { return false }
}
async function reload() { if (await confirmDiscard()) await personal.load(user.user.name) }
async function restoreDefaults() {
  try {
    await ElMessageBox.confirm(t('确定清除个人样式并跟随站点默认设置吗？'), t('提示'), { confirmButtonText: t('恢复默认'), cancelButtonText: t('取消'), type: 'warning' })
    if (await personal.persist(null, true)) { syncForm(); ElMessage.success(t('已恢复站点默认样式。')) }
  } catch { /* User dismissed the confirmation. */ }
}
onBeforeRouteLeave(async to => {
  if (isPublicPage(to.path)) return true
  if (themeSwitchTask) await themeSwitchTask
  return confirmDiscard()
})
function beforeUnload(event) { if (dirty.value) { event.preventDefault(); event.returnValue = '' } }
onMounted(() => window.addEventListener('beforeunload', beforeUnload))
onBeforeUnmount(() => { personal.preview = null; window.removeEventListener('beforeunload', beforeUnload) })
</script>

<style scoped>
.appearance-page { max-width: 1100px; margin: auto; padding: var(--app-page-padding); color: var(--app-text-main); }
.appearance-heading { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-bottom: 24px; } .appearance-heading span, .appearance-preview > span { color: var(--app-accent); font-size: calc(12px * var(--app-font-scale)); } h1 { font-size: calc(30px * var(--app-font-scale)); margin: 12px 0; } p { line-height: 1.8; font-size: calc(14px * var(--app-font-scale)); } .appearance-heading p, small, .appearance-note { color: var(--app-text-muted); }
.appearance-fields { border: 0; padding: 0; margin: 0; display: grid; gap: var(--app-page-gap); min-width: 0; } .appearance-panel { min-width: 0; border: var(--app-card-outline-width) solid var(--app-header-border); border-radius: var(--app-radius-lg); padding: var(--app-card-padding); background: var(--app-surface); box-shadow: var(--app-card-shadow); backdrop-filter: var(--app-card-backdrop); } h2 { font-size: calc(18px * var(--app-font-scale)); margin: 0 0 18px; }
button, select, input { font: inherit; font-size: calc(14px * var(--app-font-scale)); color: var(--app-text-main); background: var(--app-surface-strong); border: 1px solid var(--app-header-border); border-radius: var(--app-radius-sm); box-sizing: border-box; } button { padding: 10px 14px; cursor: pointer; } button:disabled { opacity: .5; cursor: default; } select, input[type=text] { padding: 11px; min-width: 0; } input[type=checkbox] { accent-color: var(--app-accent); width: 18px; height: 18px; }
.appearance-themes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; } .appearance-themes button { text-align: left; display: grid; gap: 10px; padding: 18px; } .appearance-themes .selected { border-color: var(--app-accent); background: var(--app-accent-soft); } .appearance-themes small { line-height: 1.7; } .theme-swatches { display: flex; gap: 6px; } .theme-swatches i { width: 20px; height: 20px; border-radius: 50%; border: 1px solid var(--app-header-border); }
.saved-themes article { min-width: 0; display: grid; gap: 6px; } .saved-themes article > button:first-child { width: 100%; min-width: 0; } .saved-themes strong { overflow-wrap: anywhere; } .saved-themes .delete-theme { justify-self: end; padding: 7px 10px; color: var(--app-accent-alt); }
.appearance-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; } label { display: grid; gap: 9px; font-size: calc(14px * var(--app-font-scale)); } .motion-option { display: flex; align-items: center; margin-top: 22px; } .colors-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } .color-inputs { display: flex; align-items: center; gap: 6px; } .color-inputs input[type=text] { width: 100%; } input[type=color] { width: 38px; height: 40px; flex-shrink: 0; padding: 3px; cursor: pointer; } .color-inputs button { flex-shrink: 0; padding: 10px 7px; }
.appearance-preview h2 { margin: 15px 0; color: var(--app-text-strong); } .preview-button, .save-appearance { background: var(--app-button-primary); color: var(--app-button-text); } .appearance-actions { padding: 22px 0; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px; align-items: center; } .appearance-actions p { color: var(--app-text-muted); margin: 0; font-size: calc(12px * var(--app-font-scale)); } .appearance-actions > div { display: flex; gap: 8px; flex-wrap: wrap; } .appearance-error { color: var(--app-accent-alt); }
button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid var(--app-accent); outline-offset: 2px; }
@media (max-width: 850px) { .colors-grid { grid-template-columns: 1fr; } }
@media (max-width: 600px) { h1 { font-size: calc(25px * var(--app-font-scale)); } .appearance-heading { align-items: flex-start; flex-direction: column; } .appearance-themes { grid-template-columns: repeat(2, minmax(0, 1fr)); } .appearance-grid { grid-template-columns: 1fr; } .appearance-actions > div { width: 100%; } .appearance-actions button { flex: 1; } }
</style>

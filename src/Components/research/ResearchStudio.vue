<template>
  <section class="research-studio">
    <header class="research-hero"><div><span>{{ $t('研究生科研工作台') }}</span><h1>{{ $t('科研学习') }}</h1><p>{{ $t('从研究问题到证据与表达，建立自己的科研学习记录。') }}</p></div><span class="privacy-note">{{ $t('个人资料按账号保存，仅自己可见') }}</span></header>
    <div class="research-stats"><div v-for="kind in kinds" :key="kind.id"><span>{{ $t(kind.label) }}</span><strong>{{ summary.counts[kind.id] || 0 }}</strong></div><div><span>{{ $t('逾期计划') }}</span><strong>{{ summary.counts.overdue || 0 }}</strong></div></div>
    <div class="research-tabs" role="group" :aria-label="$t('科研功能')"><button :class="{ active: tab === 'learn' }" :aria-pressed="tab === 'learn'" @click="tab = 'learn'">{{ $t('科研入门') }}</button><button v-for="kind in kinds" :key="kind.id" :aria-pressed="tab === kind.id" :class="{ active: tab === kind.id }" @click="tab = kind.id">{{ $t(kind.label) }}</button></div>
    <p v-if="error" class="research-error" role="alert">{{ error }} <button @click="reload">{{ $t('重试') }}</button></p>
    <div v-if="tab === 'learn'" class="learning-layout">
      <aside class="research-panel lesson-nav"><h2>{{ $t('学习路径') }} <small>{{ summary.completed.length }} / {{ lessons.length }}</small></h2><button v-for="(unit, index) in lessons" :key="unit.id" :class="{ active: lessonId === unit.id }" :aria-current="lessonId === unit.id ? 'step' : undefined" @click="lessonId = unit.id"><span>{{ summary.completed.includes(unit.id) ? '✓' : String(index + 1).padStart(2, '0') }}</span>{{ text(unit.title) }}</button></aside>
      <article class="research-panel lesson-content"><span class="section-kicker">{{ $t('方法与实践') }}</span><h2>{{ text(lesson.title) }}</h2><p>{{ text(lesson.summary) }}</p><ol><li v-for="(step, index) in lesson.steps" :key="index">{{ text(step) }}</li></ol><p class="lesson-task">{{ text(lesson.task) }}</p><button class="primary" :disabled="progressBusy" @click="toggleProgress">{{ summary.completed.includes(lesson.id) ? $t('撤销完成标记') : $t('标记本课已完成') }}</button><div class="research-resources"><h3>{{ $t('官方学习资源') }}</h3><a v-for="resource in resources" :key="resource.url" :href="resource.url" target="_blank" rel="noopener noreferrer">{{ $t(resource.label) }} ↗</a></div></article>
    </div>
    <div v-else>
      <form class="record-toolbar" @submit.prevent="search"><input v-model="query" :placeholder="$t('搜索科研记录标题')" :aria-label="$t('搜索科研记录标题')" /><select v-model="status" :aria-label="$t('记录状态')" @change="search"><option value="">{{ $t('全部状态') }}</option><option v-for="item in statuses" :key="item.id" :value="item.id">{{ $t(item.label) }}</option></select><button>{{ $t('搜索') }}</button><button type="button" class="primary" @click="openNew">＋ {{ $t('新建科研记录') }}</button></form>
      <p v-if="loading" role="status">{{ $t('加载中...') }}</p><p v-else-if="!rows.length && !error" class="empty-note">{{ $t('还没有记录，从一篇论文或一个研究问题开始吧。') }}</p>
      <div class="research-records"><article v-for="row in rows" :key="row.id" class="research-panel record-card"><div class="card-meta"><span>{{ $t(statusLabel(row.status)) }}</span><span v-if="row.due_date">{{ $t('截止日期') }} {{ row.due_date }}</span></div><h2>{{ row.title }}</h2><p>{{ preview(row) }}</p><small>{{ $t('更新时间') }} {{ formatDate(row.updated_at) }}</small><div class="card-actions"><button @click="openEdit(row)">{{ $t('查看与编辑') }}</button><button @click="exportNote(row)">{{ $t('导出笔记') }}</button><button class="danger" :disabled="saving" @click="remove(row)">{{ $t('删除') }}</button></div></article></div>
      <div v-if="total > 20" class="pagination"><button :disabled="page <= 1 || loading" @click="page--; loadRecords()">{{ $t('上一页') }}</button><span>{{ page }} / {{ Math.ceil(total / 20) }}</span><button :disabled="page * 20 >= total || loading" @click="page++; loadRecords()">{{ $t('下一页') }}</button></div>
    </div>
    <el-dialog v-model="editorOpen" :title="$t(editingId ? '编辑科研记录' : '新建科研记录')" width="min(760px, 95vw)" :close-on-click-modal="false" :close-on-press-escape="!saving" :show-close="!saving" :before-close="beforeClose">
      <form class="research-form" @submit.prevent="save"><label>{{ $t('标题') }}<input v-model="form.title" required maxlength="200" /></label><div class="form-row"><label>{{ $t('记录状态') }}<select v-model="form.status"><option v-for="item in statuses" :key="item.id" :value="item.id">{{ $t(item.label) }}</option></select></label><label v-if="form.kind === 'plan'">{{ $t('截止日期') }}<input v-model="form.due_date" type="date" /></label></div>
        <label v-for="[key, label] in fields[form.kind]" :key="key">{{ $t(label) }}<input v-if="['authors', 'year', 'source', 'url'].includes(key)" v-model="form.fields[key]" :type="key === 'url' ? 'url' : 'text'" maxlength="20000" /><textarea v-else v-model="form.fields[key]" rows="4" maxlength="20000" /></label>
        <p v-if="formError" class="research-error" role="alert">{{ formError }}</p><div class="form-actions"><span>{{ $t('点击保存后同步到数据库') }}</span><button type="button" :disabled="saving" @click="requestClose">{{ $t('取消') }}</button><button class="primary" :disabled="saving">{{ saving ? $t('正在保存…') : $t('保存') }}</button></div>
      </form>
    </el-dialog>
  </section>
</template>
<script setup>
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { locale, t, formatDate } from '@/i18n'
import { researchApi } from '@/api/researchApi'
import { getErrorMessage } from '@/utils/requestError'
import { lessons, recordKinds as kinds, researchFields as fields, resources } from './content'
import { researchMarkdown, noteFilename } from '@/utils/researchNotes'
import { isPublicPage } from '@/utils/authGuard'
const tab = ref('learn'), lessonId = ref(lessons[0].id), summary = ref({ counts: {}, completed: [] })
const text = pair => pair[locale.value === 'en' ? 1 : 0]
const lesson = computed(() => lessons.find(unit => unit.id === lessonId.value) || lessons[0])
const statuses = [{ id: 'todo', label: '待开始' }, { id: 'doing', label: '进行中' }, { id: 'done', label: '已完成' }]
const statusLabel = value => statuses.find(item => item.id === value)?.label || ''
const query = ref(''), status = ref(''), page = ref(1), total = ref(0), rows = ref([]), loading = ref(false), error = ref(''), progressBusy = ref(false)
const editorOpen = ref(false), editingId = ref(null), saving = ref(false), formError = ref(''), form = ref({ kind: 'paper', title: '', status: 'todo', fields: {}, due_date: '' })
let controller, sequence = 0, disposed = false, savedForm = ''
const dirty = computed(() => editorOpen.value && JSON.stringify(form.value) !== savedForm)
async function loadSummary() { summary.value = (await researchApi.overview()).data }
async function loadRecords() {
  controller?.abort(); controller = new AbortController(); const current = ++sequence
  loading.value = true; error.value = ''; rows.value = []
  try {
    const response = await researchApi.list({ kind: tab.value, q: query.value, status: status.value, page: page.value }, controller.signal)
    if (disposed || current !== sequence) return
    rows.value = response.data.items; total.value = response.data.total
  } catch (exception) { if (current === sequence && exception.code !== 'ERR_CANCELED') error.value = getErrorMessage(exception) }
  finally { if (current === sequence) loading.value = false }
}
async function reload() { error.value = ''; try { await loadSummary(); if (!disposed && tab.value !== 'learn') await loadRecords() } catch (exception) { if (!disposed) error.value = getErrorMessage(exception) } }
function search() { page.value = 1; loadRecords() }
async function toggleProgress() {
  if (progressBusy.value) return
  progressBusy.value = true; error.value = ''
  try { summary.value.completed = (await researchApi.progress(lesson.value.id, !summary.value.completed.includes(lesson.value.id))).data.completed }
  catch (exception) { error.value = getErrorMessage(exception) }
  finally { progressBusy.value = false }
}
function openNew() { editingId.value = null; form.value = { kind: tab.value, title: '', status: 'todo', fields: {}, due_date: '' }; formError.value = ''; savedForm = JSON.stringify(form.value); editorOpen.value = true }
function openEdit(row) { editingId.value = row.id; form.value = JSON.parse(JSON.stringify(row)); formError.value = ''; savedForm = JSON.stringify(form.value); editorOpen.value = true }
async function confirmLeave() {
  if (saving.value) return false
  if (!dirty.value) return true
  try { await ElMessageBox.confirm(t('记录尚未保存，确定离开吗？'), t('提示'), { confirmButtonText: t('离开'), cancelButtonText: t('继续编辑'), type: 'warning' }); return true } catch { return false }
}
async function beforeClose(done) { if (await confirmLeave()) done() }
async function requestClose() { if (await confirmLeave()) editorOpen.value = false }
onBeforeRouteLeave(to => isPublicPage(to.path) ? true : confirmLeave())
async function save() {
  if (saving.value) return
  saving.value = true; formError.value = ''
  try {
    const value = form.value
    const data = { kind: value.kind, title: value.title, status: value.status, fields: value.fields, due_date: value.due_date || null, ...(editingId.value ? { version: value.version } : {}) }
    if (editingId.value) await researchApi.update(editingId.value, data); else await researchApi.create(data)
    savedForm = JSON.stringify(form.value); editorOpen.value = false
    ElMessage.success(t('科研记录已保存。')); await reload()
  } catch (exception) { formError.value = getErrorMessage(exception) }
  finally { saving.value = false }
}
async function remove(row) {
  try {
    await ElMessageBox.confirm(t('确定删除科研记录“{0}”吗？', [row.title]), t('删除确认'), { type: 'warning', confirmButtonText: t('确定删除'), cancelButtonText: t('取消') })
    saving.value = true; await researchApi.remove(row.id, row.version)
    if (rows.value.length === 1 && page.value > 1) page.value--
    await reload()
  } catch (exception) { if (!['cancel', 'close'].includes(exception)) error.value = getErrorMessage(exception) }
  finally { saving.value = false }
}
const preview = row => Object.values(row.fields || {}).find(value => value.trim())?.slice(0, 160) || t('尚未填写详细记录')
function exportNote(row) {
  const blob = new Blob([researchMarkdown(row, fields[row.kind], t)], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob), link = document.createElement('a')
  link.href = url; link.download = noteFilename(row.title); link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
}
watch(tab, () => { controller?.abort(); sequence++; query.value = ''; status.value = ''; page.value = 1; error.value = ''; reload() }, { immediate: true })
onBeforeUnmount(() => { disposed = true; sequence++; controller?.abort() })
</script>
<style scoped>
.research-studio { max-width: 1200px; margin: auto; padding: 28px; color: var(--app-text-main); } .research-hero { display: flex; justify-content: space-between; gap: 20px; align-items: center; } .research-hero span, .section-kicker { color: var(--app-accent); font-size: 12px; } h1 { font-size: 30px; margin: 12px 0; } h2 { font-size: 19px; line-height: 1.7; } p, li { line-height: 1.9; font-size: 14px; } .research-hero p, .privacy-note, small { color: var(--app-text-muted); } .privacy-note { max-width: 220px; line-height: 1.8; }
.research-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin: 28px 0; } .research-stats > div { display: grid; gap: 12px; padding: 20px; border: 1px solid var(--app-header-border); background: var(--app-surface); border-radius: 12px; } .research-stats span { font-size: 12px; color: var(--app-text-muted); } .research-stats strong { font-size: 29px; font-weight: 500; }
button, input, select, textarea { font: inherit; font-size: 14px; color: var(--app-text-main); border: 1px solid var(--app-header-border); border-radius: 8px; padding: 10px 13px; background: var(--app-surface-strong); box-sizing: border-box; } button { cursor: pointer; } button:disabled { opacity: .5; cursor: default; } .primary, button.active { color: var(--app-accent); background: var(--app-accent-soft); border-color: var(--app-accent); } .research-tabs { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; } .learning-layout { display: grid; grid-template-columns: 270px minmax(0, 1fr); gap: 22px; } .research-panel { border: 1px solid var(--app-header-border); border-radius: 13px; padding: 24px; background: var(--app-surface); min-width: 0; } .lesson-nav h2 { margin-top: 0; display: flex; justify-content: space-between; } .lesson-nav button { display: flex; gap: 14px; width: 100%; text-align: left; margin: 8px 0; line-height: 1.7; } .lesson-nav button span { color: var(--app-accent); } .lesson-content h2 { font-size: 24px; } .lesson-content li { padding: 8px 0; } .lesson-task { padding: 14px; border-left: 3px solid var(--app-accent); background: var(--app-surface-soft); } .research-resources { border-top: 1px solid var(--app-header-border); margin-top: 25px; padding-top: 15px; } .research-resources h3 { font-size: 14px; } .research-resources a { display: inline-block; color: var(--app-accent); font-size: 13px; margin: 8px 16px 8px 0; text-decoration: none; }
.record-toolbar { display: flex; gap: 10px; margin-bottom: 22px; flex-wrap: wrap; } .record-toolbar input { flex: 1; min-width: 130px; } .research-records { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; } .record-card { display: flex; flex-direction: column; } .card-meta { display: flex; justify-content: space-between; gap: 10px; font-size: 12px; color: var(--app-accent); } .record-card h2, .record-card p { overflow-wrap: anywhere; } .record-card p { flex: 1; color: var(--app-text-muted); white-space: pre-wrap; } .card-actions, .pagination { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 20px; } .pagination { justify-content: center; align-items: center; } .danger, .research-error { color: var(--app-accent-alt); } .empty-note { padding: 40px; text-align: center; color: var(--app-text-muted); }
.research-form { display: grid; gap: 18px; } .research-form label { display: grid; gap: 8px; font-size: 14px; } .research-form input, .research-form select, textarea { width: 100%; } .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; } .form-actions { display: flex; gap: 10px; justify-content: flex-end; align-items: center; flex-wrap: wrap; border-top: 1px solid var(--app-header-border); padding-top: 20px; } .form-actions span { margin-right: auto; font-size: 12px; color: var(--app-text-muted); }
button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, a:focus-visible { outline: 2px solid var(--app-accent); outline-offset: 2px; }
@media (max-width: 800px) { .learning-layout { grid-template-columns: 1fr; } .lesson-nav { display: flex; flex-wrap: wrap; gap: 7px; } .lesson-nav h2 { width: 100%; } .lesson-nav button { width: auto; flex: 1 1 180px; margin: 0; } }
@media (max-width: 550px) { .research-studio { padding: 18px 10px; } .research-hero { flex-direction: column; align-items: flex-start; gap: 4px; } .research-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin: 20px 0; } .research-panel { padding: 18px; } .research-records { grid-template-columns: 1fr; } .form-row { grid-template-columns: 1fr; } .card-actions button { flex: 1; font-size: 12px; padding: 9px; } }
</style>

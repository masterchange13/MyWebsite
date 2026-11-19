<template>
  <div class="plugins-page">
    <header class="market-hero"><div><span class="eyebrow">{{ $t("PLUGIN MARKETPLACE") }}</span><h1>{{ $t("插件市场") }}</h1><p>{{ $t("把喜欢的小工具装进自己的工具箱，也把你制作的网页工具分享给大家。") }}</p></div><button class="action primary" @click="openEditor()">{{ $t("＋ 发布插件") }}</button></header>
    <div class="market-toolbar">
      <div class="market-tabs" :aria-label="$t(&quot;插件列表&quot;)"><button v-for="tab in tabs" :key="tab.id" class="action" :aria-pressed="mode === tab.id" :class="{ selected: mode === tab.id }" @click="mode = tab.id">{{ tab.name }}</button></div>
      <div class="market-filter"><input v-model="query" :placeholder="$t(&quot;搜索插件名称或介绍&quot;)" :aria-label="$t(&quot;搜索插件&quot;)" /><select v-model="category" :aria-label="$t(&quot;插件分类&quot;)"><option value="">{{ $t("全部分类") }}</option><option v-for="(label, id) in categories" :key="id" :value="id">{{ $t(label) }}</option></select></div>
    </div>
    <p class="market-note">{{ $t("所有工具均需安装后使用。安装后会出现在网站对应菜单中，卸载后会移除入口。安装记录保存在账号下，跨设备可用。") }}</p>
    <p v-if="route.query.required" class="market-note" role="status">{{ $t("请先安装所需插件，然后从“我的插件”打开。") }}</p>
    <p v-if="error" role="alert" class="error">{{ $t(error) }} <button class="action" @click="load">{{ $t("重试") }}</button></p>
    <p v-if="loading" role="status">{{ $t("正在加载插件…") }}</p>
    <p v-else-if="!items.length && !error" class="empty">{{ mode === 'installed' ? $t("还没有安装插件，去插件市场挑选一个吧。") : mode === 'mine' ? $t("你还没有发布插件，点击“发布插件”分享一个网页工具。") : $t("没有找到匹配的插件。") }}</p>
    <section class="plugin-grid" :aria-busy="loading">
      <article v-for="plugin in items" :key="plugin.id" class="plugin-card">
        <div class="plugin-meta"><span>{{ $t(categories[plugin.category] || '其他') }}</span><span>{{ plugin.is_builtin ? $t("内置") : $t("社区") }}</span></div>
        <h2>{{ plugin.is_builtin ? $t(plugin.name) : plugin.name }}</h2><p class="plugin-description">{{ plugin.is_builtin ? $t(plugin.description) : plugin.description }}</p>
        <p class="plugin-author">{{ plugin.is_builtin ? $t(plugin.author) : plugin.author }} · {{ plugin.install_count }} {{ $t("人安装") }}</p>
        <p v-if="!plugin.is_published" class="status-tag">{{ $t("已下架 / 草稿") }}</p><p v-else-if="plugin.requires_advanced" class="status-tag">{{ $t("高级用户工具") }}</p>
        <div class="plugin-actions">
          <template v-if="plugin.installed">
            <button v-if="plugin.is_builtin" class="action primary" :disabled="!plugin.can_use" @click="router.push(plugin.target)">{{ $t("打开工具") }}</button>
            <a v-else-if="plugin.can_use" class="action primary" :href="safeUrl(plugin.target)" target="_blank" rel="noopener noreferrer">{{ $t("打开网页 ↗") }}</a>
            <span v-else class="unavailable">{{ $t("当前不可用") }}</span>
            <button class="action" :disabled="busy !== null" @click="mutate('uninstall', plugin)">{{ $t("卸载") }}</button>
          </template>
          <button v-else class="action primary" :disabled="busy !== null || !plugin.can_install" @click="mutate('install', plugin)">{{ busy === plugin.id ? $t("处理中…") : $t("安装插件") }}</button>
          <template v-if="plugin.is_owner"><button class="action" @click="openEditor(plugin)">{{ $t("编辑") }}</button><button v-if="plugin.is_published" class="action" :disabled="busy !== null" @click="mutate('withdraw', plugin)">{{ $t("下架") }}</button></template>
        </div>
      </article>
    </section>
    <div v-if="total > 24" class="pagination"><button class="action" :disabled="page === 1 || loading" @click="page--">{{ $t("上一页") }}</button><span>{{ page }} / {{ Math.ceil(total / 24) }}</span><button class="action" :disabled="page * 24 >= total || loading" @click="page++">{{ $t("下一页") }}</button></div>
    <el-dialog v-model="editorOpen" :title="editingId ? $t(&quot;编辑网页插件&quot;) : $t(&quot;发布网页插件&quot;)" width="min(560px, 94vw)" :close-on-click-modal="false">
      <form class="publish-form" @submit.prevent="submit">
        <label>{{ $t("插件名称") }}<input v-model="form.name" required maxlength="80" :placeholder="$t(&quot;例如：我的番茄钟&quot;)" /></label>
        <label>{{ $t("分类") }}<select v-model="form.category"><option v-for="(label, id) in categories" :key="id" :value="id">{{ $t(label) }}</option></select></label>
        <label>{{ $t("网页工具地址") }}<input v-model="form.target" type="url" required maxlength="1000" placeholder="https://example.com/my-tool" /></label>
        <label>{{ $t("功能介绍") }}<textarea v-model="form.description" required maxlength="2000" rows="5" :placeholder="$t(&quot;说明用途和使用方法&quot;)" /></label>
        <label class="publish-check"><input v-model="form.is_published" type="checkbox" /> {{ $t("在市场公开发布（取消勾选则保存为草稿）") }}</label>
        <p>{{ $t("请发布你有权分享的网页工具。这里发布工具入口，不上传或运行服务器程序。") }}</p>
        <p v-if="publishError" class="error" role="alert">{{ $t(publishError) }}</p>
        <div class="publish-actions"><button type="button" class="action" @click="editorOpen = false">{{ $t("取消") }}</button><button class="action primary" type="submit" :disabled="publishing">{{ publishing ? $t("正在保存…") : $t("保存插件") }}</button></div>
      </form>
    </el-dialog>
  </div>
</template>

<script setup>
import { t as uiText } from '@/i18n'

import { onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { usePluginStore } from '@/stores/pluginStore'
import { ElMessage } from 'element-plus'
import { pluginsApi } from '@/api/pluginsApi'
const router = useRouter()
const route = useRoute()
const pluginStore = usePluginStore()
const tabs = [{ id: 'market', get name() { return uiText("插件市场") } }, { id: 'installed', get name() { return uiText("我的插件") } }, { id: 'mine', get name() { return uiText("我的发布") } }]
const mode = ref('market'), query = ref(''), category = ref(''), page = ref(1), total = ref(0)
const items = ref([]), loading = ref(false), error = ref(''), busy = ref(null)
const categories = ref({ productivity: uiText("效率工具"), traditional: uiText("传统文化"), learning: uiText("学习"), media: uiText("媒体"), other: uiText("其他") })
const editorOpen = ref(false), editingId = ref(null), publishing = ref(false), publishError = ref('')
const form = reactive({ name: '', description: '', target: '', category: 'productivity', is_published: true })
let controller, sequence = 0, searchTimer, disposed = false
function safeUrl(value) { try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : undefined } catch { return undefined } }
async function load() {
  controller?.abort(); controller = new AbortController()
  const current = ++sequence
  loading.value = true; error.value = ''
  try {
    const response = await pluginsApi.list({ mode: mode.value, q: query.value, category: category.value, page: page.value }, controller.signal)
    if (disposed || current !== sequence) return
    items.value = response.data.items; total.value = response.data.total; categories.value = response.data.categories
  } catch (exception) { if (!disposed && current === sequence && exception.code !== 'ERR_CANCELED') error.value = exception.response?.data?.message || uiText("插件列表加载失败，请重试。") }
  finally { if (!disposed && current === sequence) loading.value = false }
}
function openEditor(plugin = null) {
  editingId.value = plugin?.id || null
  Object.assign(form, { name: plugin?.name || '', description: plugin?.description || '', target: plugin?.target || '', category: plugin?.category || 'productivity', is_published: plugin?.is_published ?? true })
  publishError.value = ''; editorOpen.value = true
}
async function submit() {
  if (publishing.value) return
  publishing.value = true; publishError.value = ''
  try {
    if (editingId.value) await pluginsApi.update(editingId.value, { ...form })
    else await pluginsApi.publish({ ...form })
    editorOpen.value = false; ElMessage.success(uiText("插件已保存"))
    mode.value = 'mine'; query.value = ''; category.value = ''; page.value = 1
    await load()
  } catch (exception) { publishError.value = exception.response?.data?.message || uiText("保存失败，请稍后重试。") }
  finally { publishing.value = false }
}
async function mutate(action, plugin) {
  if (busy.value !== null) return
  busy.value = plugin.id
  try { const response = await pluginsApi[action](plugin.id); await pluginStore.refresh(); ElMessage.success(response.message); await load() }
  catch (exception) { ElMessage.error(exception.response?.data?.message || uiText("操作失败，请重试。")) }
  finally { busy.value = null }
}
watch([mode, category], () => { page.value = 1; load() })
watch(page, load)
watch(query, () => { clearTimeout(searchTimer); searchTimer = setTimeout(() => { page.value = 1; load() }, 300) })
onMounted(load)
onBeforeUnmount(() => { disposed = true; controller?.abort(); clearTimeout(searchTimer) })
</script>

<style scoped>
.plugins-page { height: 100%; overflow: auto; padding: var(--app-page-padding, 24px); box-sizing: border-box; color: var(--app-text-main); }
.market-hero, .market-toolbar, .plugin-meta, .plugin-actions, .pagination, .publish-actions { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.market-hero { padding: 12px 0 24px; } .eyebrow { font-size: 11px; color: var(--app-accent); letter-spacing: .14em; } h1 { font-size: 30px; margin: 10px 0; } p { line-height: 1.8; font-size: 13px; }
.market-hero p, .market-note, .plugin-author { color: var(--app-text-muted); } .market-tabs, .market-filter { display: flex; gap: 8px; flex-wrap: wrap; } .market-filter input { width: 220px; }
.action { display: inline-block; padding: 9px 14px; font: inherit; font-size: 13px; color: var(--app-text-main); background: var(--app-surface-soft); border: 1px solid var(--app-header-border); border-radius: 8px; cursor: pointer; text-decoration: none; }
.action.primary, .action.selected { border-color: var(--app-accent); background: var(--app-accent-soft); color: var(--app-accent); } .action:disabled { opacity: .4; cursor: default; }
.plugin-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(270px, 100%), 1fr)); gap: 18px; padding: 12px 0 24px; }
.plugin-card { display: flex; flex-direction: column; padding: 22px; border: 1px solid var(--app-header-border); border-radius: var(--app-radius-md, 16px); background: var(--app-surface); min-width: 0; }
.plugin-meta, .status-tag { font-size: 11px; color: var(--app-accent); } h2 { font-size: 20px; margin: 18px 0 8px; } .plugin-description { flex: 1; white-space: pre-wrap; overflow-wrap: anywhere; } .plugin-actions { justify-content: flex-start; margin-top: 12px; gap: 8px; }
.error { color: var(--app-accent-alt); } .empty { padding: 48px 16px; text-align: center; color: var(--app-text-muted); } .pagination { justify-content: center; padding-bottom: 18px; } .unavailable { font-size: 12px; color: var(--app-text-muted); }
input:not([type=checkbox]), select, textarea { box-sizing: border-box; padding: 9px 12px; background: var(--app-surface-strong); color: var(--app-text-main); border: 1px solid var(--app-header-border); border-radius: 8px; font: inherit; min-width: 0; }
.publish-form { display: grid; gap: 15px; } .publish-form label { display: grid; gap: 7px; font-size: 13px; } .publish-form input:not([type=checkbox]), .publish-form select, textarea { width: 100%; } .publish-form p { color: var(--app-text-muted); margin: 0; } .publish-form .error { color: var(--app-accent-alt); } .publish-form .publish-check { display: flex; align-items: center; }
button:focus-visible, input:focus-visible, a:focus-visible, select:focus-visible, textarea:focus-visible { outline: 2px solid var(--app-accent); outline-offset: 3px; }
@media(max-width: 600px) { .plugins-page { padding: 12px; } .market-filter { width: 100%; } .market-filter input { flex: 1; width: 120px; } .market-hero h1 { font-size: 26px; } .plugin-card { padding: 18px; } }
</style>

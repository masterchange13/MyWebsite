<template>
  <section class="changelog-page">
    <header class="changelog-heading">
      <div><span class="eyebrow">{{ $t('网站成长记录') }}</span><h1>{{ $t('更新日志') }}</h1><p>{{ $t('查看每次发布带来的新功能、体验优化与问题修复。') }}</p></div>
      <router-link v-if="userStore.user.isAdvanced" class="manage-link" to="/manage/releases">{{ $t('管理更新日志') }} →</router-link>
    </header>
    <form class="changelog-toolbar" @submit.prevent="search">
      <input v-model="query" :placeholder="$t('搜索版本、功能或变更内容')" :aria-label="$t('搜索更新日志')" maxlength="200" />
      <select v-model="kind" :aria-label="$t('变更类型')" @change="search"><option value="">{{ $t('全部变更') }}</option><option v-for="item in changeKinds" :key="item.id" :value="item.id">{{ $t(item.label) }}</option></select>
      <button type="submit">{{ $t('搜索') }}</button><button type="button" @click="load">{{ $t('刷新') }}</button>
    </form>
    <p v-if="error" class="changelog-error" role="alert">{{ error }} <button @click="load">{{ $t('重试') }}</button></p>
    <p v-else-if="loading" role="status">{{ $t('加载中...') }}</p>
    <template v-else>
      <p class="record-count" aria-live="polite">{{ $t('共 {0} 条更新记录', [total]) }}</p>
      <div v-if="!entries.length" class="changelog-empty">{{ $t('暂无符合条件的更新记录') }}</div>
      <ol v-else class="release-timeline">
        <li v-for="entry in entries" :key="entry.id" class="release-item">
          <div class="release-date"><time :datetime="entry.release_date">{{ entry.release_date }}</time><span>{{ entry.version }}</span></div>
          <article class="release-card"><div class="release-meta"><span class="release-kind" :class="entry.kind">{{ $t(changeKinds.find(item => item.id === entry.kind)?.label || '') }}</span><span class="mobile-version">{{ entry.version }}</span></div><h2>{{ releaseText(entry, locale).title }}</h2><p class="release-content">{{ releaseText(entry, locale).content }}</p></article>
        </li>
      </ol>
      <nav v-if="total > 10" class="changelog-pagination" :aria-label="$t('更新日志分页')"><button :disabled="page <= 1" @click="changePage(page - 1)">{{ $t('上一页') }}</button><span>{{ page }} / {{ Math.ceil(total / 10) }}</span><button :disabled="page * 10 >= total" @click="changePage(page + 1)">{{ $t('下一页') }}</button></nav>
    </template>
  </section>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { locale } from '@/i18n'
import { useUserStore } from '@/stores/userStore'
import { changelogApi } from '@/api/changelogApi'
import { getErrorMessage } from '@/utils/requestError'
import { changeKinds, releaseText } from '@/utils/changelog'

const userStore = useUserStore()
const entries = ref([]), total = ref(0), page = ref(1), query = ref(''), kind = ref(''), loading = ref(false), error = ref('')
let controller, sequence = 0, disposed = false
async function load() {
  controller?.abort(); controller = new AbortController()
  const current = ++sequence
  loading.value = true; error.value = ''; entries.value = []
  try {
    const response = await changelogApi.list({ page: page.value, q: query.value, kind: kind.value }, controller.signal)
    if (disposed || current !== sequence) return
    entries.value = response.data.items; total.value = response.data.total
  } catch (exception) { if (!disposed && current === sequence && exception.code !== 'ERR_CANCELED') error.value = getErrorMessage(exception) }
  finally { if (!disposed && current === sequence) loading.value = false }
}
function search() { page.value = 1; load() }
function changePage(value) { page.value = value; load() }
onMounted(load)
onBeforeUnmount(() => { disposed = true; sequence++; controller?.abort() })
</script>

<style scoped>
.changelog-page { max-width: 1050px; margin: auto; padding: 32px 26px; color: var(--app-text-main); }
.changelog-heading { display: flex; justify-content: space-between; align-items: center; gap: 24px; margin-bottom: 28px; }
.eyebrow { color: var(--app-accent); font-size: 12px; } h1 { font-size: 30px; margin: 12px 0; } .changelog-heading p { font-size: 14px; color: var(--app-text-muted); line-height: 1.9; }
.manage-link { color: var(--app-accent); font-size: 14px; white-space: nowrap; text-decoration: none; }
button, input, select { font: inherit; font-size: 14px; padding: 11px 14px; border-radius: 8px; color: var(--app-text-main); background: var(--app-surface-strong); border: 1px solid var(--app-header-border); box-sizing: border-box; } button { cursor: pointer; } button:disabled { opacity: .45; cursor: default; }
.changelog-toolbar { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 24px; } .changelog-toolbar input { flex: 1; min-width: 140px; }
.record-count { font-size: 12px; color: var(--app-text-muted); margin: 20px 0; } .release-timeline { list-style: none; padding: 0; margin: 0; } .release-item { display: grid; grid-template-columns: 145px minmax(0, 1fr); gap: 25px; padding-bottom: 28px; }
.release-date { display: grid; align-content: start; gap: 9px; padding-top: 23px; font-size: 14px; } .release-date span { font-size: 12px; color: var(--app-text-muted); overflow-wrap: anywhere; }
.release-card { position: relative; padding: 25px; border: 1px solid var(--app-header-border); border-radius: 13px; background: var(--app-surface); min-width: 0; }
.release-card::before { content: ''; position: absolute; left: -15px; top: 29px; width: 5px; height: 5px; background: var(--app-accent); border-radius: 50%; }
.release-meta { display: flex; gap: 12px; align-items: center; } .release-kind { color: var(--app-accent); background: var(--app-accent-soft); border: 1px solid var(--app-header-border); padding: 5px 10px; border-radius: 6px; font-size: 12px; } .release-kind.fixed, .release-kind.security { color: var(--app-accent-alt); background: var(--app-accent-alt-soft); }
h2 { font-size: 20px; line-height: 1.6; margin: 18px 0 12px; overflow-wrap: anywhere; } .release-content { white-space: pre-wrap; overflow-wrap: anywhere; line-height: 2; font-size: 14px; margin: 0; } .mobile-version { display: none; }
.changelog-pagination { display: flex; gap: 18px; align-items: center; justify-content: center; font-size: 14px; margin: 15px 0; } .changelog-empty { padding: 45px 15px; text-align: center; color: var(--app-text-muted); font-size: 14px; } .changelog-error { color: var(--app-accent-alt); line-height: 1.8; }
button:focus-visible, input:focus-visible, select:focus-visible, a:focus-visible { outline: 2px solid var(--app-accent); outline-offset: 3px; }
@media (max-width: 600px) { .changelog-page { padding: 20px 12px; } .changelog-heading { align-items: flex-start; flex-direction: column; gap: 8px; } h1 { font-size: 26px; } .release-item { grid-template-columns: 1fr; gap: 10px; padding-bottom: 25px; } .release-date { padding-top: 0; } .release-date span { display: none; } .release-card { padding: 20px; } .release-card::before { display: none; } .mobile-version { display: inline; font-size: 12px; color: var(--app-text-muted); overflow-wrap: anywhere; } .changelog-toolbar { gap: 7px; } .changelog-toolbar input { flex-basis: 100%; } .changelog-toolbar select { flex: 1; } }
</style>

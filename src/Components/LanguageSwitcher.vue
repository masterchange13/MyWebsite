<template>
  <div class="language-control">
    <label><span>{{ $t('Language') }}</span><select :aria-label="$t('Language')" :value="locale" :disabled="languageStore.saving" @change="languageStore.change($event.target.value)"><option value="zh-CN">{{ $t('Simplified Chinese') }}</option><option value="en">{{ $t('English') }}</option></select></label>
    <span v-if="languageStore.saving" role="status">{{ $t('正在保存…') }}</span>
    <span v-if="languageStore.error" class="language-error" role="alert">{{ $t(languageStore.error) }}<button @click="languageStore.retry()">{{ $t('重试') }}</button></span>
  </div>
</template>
<script setup>
import { locale } from '@/i18n'
import { useLanguageStore } from '@/stores/languageStore'
const languageStore = useLanguageStore()
</script>
<style scoped>
.language-control { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 7px; font-size: 12px; color: var(--app-text-main); }
label { display: inline-flex; align-items: center; gap: 8px; }
select { font: inherit; color: var(--app-text-main); background: var(--app-surface-strong); border: 1px solid var(--app-header-border); border-radius: 7px; padding: 7px; max-width: 145px; }
.language-error { color: var(--app-accent-alt); max-width: 240px; } button { color: inherit; background: none; border: 0; cursor: pointer; text-decoration: underline; }
</style>

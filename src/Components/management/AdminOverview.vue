<template>
  <section class="admin-overview">
    <header><span>{{ $t('网站后台') }}</span><h1>{{ $t('管理概览') }}</h1><p>{{ $t('从这里管理账号、内容与全站配置。') }}</p></header>
    <p v-if="error" class="error" role="alert">{{ error }} <el-button @click="load">{{ $t('重试') }}</el-button></p>
    <p v-else-if="loading" role="status">{{ $t('加载中...') }}</p>
    <template v-if="data">
      <div class="stat-grid"><router-link v-for="stat in stats" :key="stat.key" :to="stat.path" class="stat-card"><span>{{ $t(stat.label) }}</span><strong>{{ data.counts[stat.key] }}</strong><small>{{ $t('查看管理') }} →</small></router-link></div>
      <div class="overview-details"><article><h2>{{ $t('数据库连接') }}</h2><dl><div><dt>{{ $t('数据库类型') }}</dt><dd>{{ data.database.engine }}</dd></div><div><dt>{{ $t('数据库名称') }}</dt><dd>{{ data.database.name }}</dd></div></dl><p>{{ $t('数据库连接参数由部署环境配置，业务数据可通过左侧菜单管理。') }}</p></article>
      <article><h2>{{ $t('最近操作') }}</h2><p v-if="!data.recent.length">{{ $t('暂无操作记录') }}</p><ul v-else><li v-for="entry in data.recent" :key="entry.id"><div><strong>{{ entry.actor_name }}</strong> · {{ $t(entry.action) }} · {{ entry.object_label }}</div><small>{{ formatDate(entry.created_at) }}</small></li></ul><router-link to="/manage/audit">{{ $t('查看全部日志') }} →</router-link></article></div>
    </template>
  </section>
</template>
<script setup>
import { ref, onMounted } from 'vue'
import { managementApi } from '@/api/managementApi'
import { getErrorMessage } from '@/utils/requestError'
import { formatDate } from '@/i18n'
const data = ref(null), error = ref(''), loading = ref(true)
const stats = [
  { key: 'users', label: '网站用户', path: '/manage/users' }, { key: 'advanced', label: '高级用户', path: '/manage/users' },
  { key: 'documents', label: '文章总数', path: '/manage/documents' }, { key: 'plugins', label: '插件总数', path: '/manage/plugins' },
  { key: 'installations', label: '插件安装', path: '/manage/plugins' }, { key: 'pending_feedback', label: '待处理反馈', path: '/manage/feedback' },
]
async function load() {
  loading.value = true; error.value = ''; data.value = null
  try { data.value = (await managementApi.overview()).data }
  catch (exception) { error.value = getErrorMessage(exception) }
  finally { loading.value = false }
}
onMounted(load)
</script>
<style scoped>
header > span { color: var(--app-accent); font-size: 12px; } h1 { font-size: 28px; margin: 12px 0; } header p { color: var(--app-text-muted); font-size: 14px; margin-bottom: 30px; } .stat-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; } .stat-card { display: grid; gap: 17px; background: var(--app-surface); border: 1px solid var(--app-header-border); padding: 24px; border-radius: 13px; color: inherit; text-decoration: none; } .stat-card span { color: var(--app-text-muted); font-size: 13px; } .stat-card strong { font-size: 35px; font-weight: 500; } .stat-card small, a { color: var(--app-accent); font-size: 12px; text-decoration: none; } .overview-details { margin-top: 24px; display: grid; grid-template-columns: 1fr 1.3fr; gap: 24px; } article { padding: 25px; border: 1px solid var(--app-header-border); border-radius: 13px; background: var(--app-surface); min-width: 0; } h2 { font-size: 16px; margin: 0 0 20px; } dt, p, small { font-size: 12px; color: var(--app-text-muted); line-height: 1.8; } dd { margin: 5px 0 20px; overflow-wrap: anywhere; font-size: 14px; } ul { list-style: none; padding: 0; margin: 0 0 18px; } li { border-bottom: 1px solid var(--app-header-border); padding: 10px 0; font-size: 13px; line-height: 1.8; overflow-wrap: anywhere; } .error { color: var(--app-accent-alt); }
@media (max-width: 650px) { .stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; } .stat-card { padding: 18px; } .overview-details { grid-template-columns: 1fr; } }
</style>

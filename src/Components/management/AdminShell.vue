<template>
  <div class="admin-shell">
    <aside class="admin-sidebar">
      <router-link class="admin-brand" to="/manage"><span class="brand-mark">M</span><span>{{ $t('网站管理') }}<small>{{ $t('高级用户工作台') }}</small></span></router-link>
      <nav :aria-label="$t('管理导航')"><router-link v-for="section in managementSections" :key="section.path" :to="section.path" :class="{ selected: route.path === section.path }" :aria-current="route.path === section.path ? 'page' : undefined"><span>{{ section.mark }}</span>{{ $t(section.label) }}</router-link></nav>
      <p class="sidebar-note">{{ $t('管理操作直接保存到网站数据库。') }}</p>
    </aside>
    <div class="admin-workspace">
      <header class="admin-topbar"><div><span class="admin-indicator" />{{ $t('管理会话') }}<strong>{{ userStore.user.name }}</strong></div><div class="topbar-actions"><LanguageSwitcher /><router-link to="/navigator">{{ $t('返回网站') }}</router-link><button @click="logout" :disabled="loggingOut">{{ $t('退出登录') }}</button></div></header>
      <div class="admin-scroll"><router-view /></div>
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import { usePluginStore } from '@/stores/pluginStore'
import { useTimerStore } from '@/stores/timerStore'
import { userApi } from '@/api/userApi'
import { ElMessage } from 'element-plus'
import { getErrorMessage } from '@/utils/requestError'
import { managementSections } from '@/utils/management'
const route = useRoute(), router = useRouter(), userStore = useUserStore(), loggingOut = ref(false)
async function logout() {
  if (loggingOut.value) return
  loggingOut.value = true
  try {
    await userApi.logout()
    userStore.setUser('', 0); usePluginStore().reset(); useTimerStore().reset(); useTimerStore().resetStopwatch()
    await router.replace('/manage/login')
  } catch (error) { ElMessage.error(getErrorMessage(error)) }
  finally { loggingOut.value = false }
}
</script>
<style scoped>
.admin-shell { height: 100%; display: grid; grid-template-columns: 224px minmax(0, 1fr); color: var(--app-text-main); background: var(--app-shell-bg); }
.admin-sidebar { display: flex; flex-direction: column; gap: 35px; padding: 30px 17px; border-right: 1px solid var(--app-header-border); background: var(--app-surface-strong); overflow: auto; }
.admin-brand { display: flex; gap: 12px; align-items: center; padding: 0 10px; font-size: 18px; font-weight: 700; } .brand-mark { display: grid; place-items: center; width: 36px; height: 38px; border: 1px solid var(--app-accent); border-radius: 10px; color: var(--app-accent); } small { display: block; color: var(--app-text-muted); font-size: 11px; font-weight: 400; margin-top: 6px; }
a { text-decoration: none; color: inherit; } nav { display: grid; gap: 7px; } nav a { display: flex; align-items: center; gap: 15px; padding: 13px; border-radius: 9px; border: 1px solid transparent; font-size: 14px; } nav a > span { font-size: 11px; color: var(--app-text-muted); } nav .selected { background: var(--app-accent-soft); color: var(--app-accent); border-color: var(--app-header-border); } .sidebar-note { margin-top: auto; padding: 10px; font-size: 12px; line-height: 1.8; color: var(--app-text-muted); }
.admin-workspace { min-width: 0; min-height: 0; display: flex; flex-direction: column; } .admin-topbar { padding: 18px 30px; display: flex; justify-content: space-between; align-items: center; gap: 15px; border-bottom: 1px solid var(--app-header-border); background: var(--app-header-bg); font-size: 12px; } .admin-topbar > div { display: flex; align-items: center; gap: 12px; } .admin-indicator { background: #4fbd94; border-radius: 50%; width: 6px; height: 6px; } strong { font-weight: 500; } .topbar-actions { flex-wrap: wrap; } .topbar-actions a { color: var(--app-accent); } button { background: var(--app-surface-soft); border: 1px solid var(--app-header-border); color: var(--app-text-main); padding: 7px 10px; border-radius: 7px; font: inherit; cursor: pointer; } .admin-scroll { flex: 1; overflow: auto; min-height: 0; padding: 30px; }
@media (max-width: 850px) { .admin-shell { grid-template-columns: 1fr; grid-template-rows: auto minmax(0, 1fr); } .admin-sidebar { padding: 15px; gap: 15px; border-right: 0; border-bottom: 1px solid var(--app-header-border); } .admin-brand { font-size: 16px; } .sidebar-note { display: none; } nav { display: flex; overflow: auto; } nav a { white-space: nowrap; padding: 9px 12px; } nav a > span { display: none; } .admin-topbar { padding: 13px 16px; flex-wrap: wrap; } .admin-scroll { padding: 18px 12px; } }
</style>

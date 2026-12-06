import { createApp } from 'vue';
import App from './App.vue';
import router from '@/route/index';
import elementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import { createPinia } from 'pinia';
import piniaPersist from 'pinia-plugin-persistedstate'
import request from '@/utils/request'
import { t } from '@/i18n'
import LanguageSwitcher from '@/Components/LanguageSwitcher.vue'
import { onSessionExpired, onManagementDenied } from '@/utils/authEvents'
import { isPublicPage, loginLocation } from '@/utils/authGuard'
import { useUserStore } from '@/stores/userStore'
import { usePluginStore } from '@/stores/pluginStore'
import { useTimerStore } from '@/stores/timerStore'

const app = createApp(App);
app.config.globalProperties.$t = t
app.component('LanguageSwitcher', LanguageSwitcher)

const pinia = createPinia();
pinia.use(piniaPersist);
app.use(pinia);
onManagementDenied(() => {
  useUserStore(pinia).setAdvanced(false)
  const path = router.currentRoute.value.path
  if (((path === '/manage' || path.startsWith('/manage/')) && path !== '/manage/login') || path === '/siteSettings') {
    router.replace({ path: '/manage/login', query: { denied: '1' } })
  }
})
onSessionExpired(() => {
  const current = router.currentRoute.value
  if (isPublicPage(current.path)) return
  useUserStore(pinia).setUser('', 0)
  usePluginStore(pinia).reset()
  useTimerStore(pinia).reset()
  useTimerStore(pinia).resetStopwatch()
  router.replace(loginLocation(current.fullPath))
})

app.use(router);
app.use(elementPlus);

app.mount('#app');

// 预取 CSRF cookie（不影响渲染）
request.get('/csrf/', { showLoading: false, silentError: true }).catch(() => {});

// PWA：注册 Service Worker（仅生产环境）
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((e) => {
      console.warn('[PWA] Service Worker 注册失败:', e);
    });
  });
}

<template>
  <main class="admin-login">
    <div class="login-top"><router-link to="/">← {{ $t('返回网站') }}</router-link><LanguageSwitcher /></div>
    <section class="admin-login-card">
      <span class="admin-kicker">{{ $t('网站后台') }}</span><h1>{{ $t('管理端登录') }}</h1>
      <p>{{ $t('使用网站高级用户账号登录，管理用户、内容和网站配置。') }}</p>
      <p v-if="route.query.denied" role="alert" class="login-error">{{ $t('管理端仅限高级用户使用。') }}</p>
      <form @submit.prevent="submit">
        <label>{{ $t('用户名') }}<input v-model="username" autocomplete="username" required maxlength="255" /></label>
        <label>{{ $t('密码') }}<input v-model="password" type="password" autocomplete="current-password" required /></label>
        <p v-if="error" role="alert" class="login-error">{{ error }}</p>
        <button class="admin-primary" :disabled="busy">{{ busy ? $t('正在登录…') : $t('登录管理端') }}</button>
      </form>
      <p class="login-footnote">{{ $t('权限由数据库中的高级用户标记控制。') }}</p>
    </section>
  </main>
</template>
<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { managementApi } from '@/api/managementApi'
import { useUserStore } from '@/stores/userStore'
import { useLanguageStore } from '@/stores/languageStore'
import { getErrorMessage } from '@/utils/requestError'
import { managementReturnPath } from '@/utils/management'
const router = useRouter(), route = useRoute(), userStore = useUserStore()
const username = ref(userStore.user.name || ''), password = ref(''), error = ref(''), busy = ref(false)
async function submit() {
  if (busy.value) return
  busy.value = true; error.value = ''
  try {
    const response = await managementApi.login({ username: username.value, password: password.value })
    userStore.setUsername(response.data.username); userStore.setAdvanced(true)
    password.value = ''
    await useLanguageStore().load()
    await router.replace(managementReturnPath(route.query.redirect))
  } catch (exception) { error.value = getErrorMessage(exception) }
  finally { busy.value = false }
}
</script>
<style scoped>
.admin-login { height: 100%; overflow: auto; box-sizing: border-box; padding: 24px; background: var(--app-shell-bg); color: var(--app-text-main); }
.login-top { max-width: 1100px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; gap: 16px; }
a { color: var(--app-accent); text-decoration: none; }
.admin-login-card { box-sizing: border-box; max-width: 460px; margin: 8vh auto; padding: 38px; border: 1px solid var(--app-header-border); border-radius: 20px; background: var(--app-surface); box-shadow: var(--app-shadow-strong); }
.admin-kicker { color: var(--app-accent); font-size: 12px; letter-spacing: .15em; } h1 { margin: 14px 0; font-size: 29px; } p { font-size: 14px; line-height: 1.8; color: var(--app-text-muted); }
form { display: grid; gap: 20px; margin-top: 30px; } label { display: grid; gap: 9px; font-size: 14px; }
input { box-sizing: border-box; width: 100%; padding: 13px; color: var(--app-text-main); background: var(--app-surface-strong); border: 1px solid var(--app-header-border); border-radius: 8px; font: inherit; }
.admin-primary { padding: 13px; font: inherit; cursor: pointer; color: var(--app-button-text); background: var(--app-button-primary); border: 0; border-radius: 8px; } button:disabled { opacity: .6; cursor: wait; } .login-error { color: var(--app-accent-alt); } .login-footnote { font-size: 12px; margin: 24px 0 0; }
@media (max-width: 520px) { .admin-login { padding: 16px; } .admin-login-card { padding: 25px; margin: 5vh auto; } }
</style>

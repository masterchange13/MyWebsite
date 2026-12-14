<template>
  <header class="workspace-header">
    <div class="header-row">
      <button class="icon-button mobile-menu" type="button" :aria-label="$t('打开网站导航')" @click="mobileMenuOpen = true"><el-icon><Menu /></el-icon></button>
      <button class="workspace-brand" type="button" :title="brandTitle" @click="navigate('/navigator')"><span class="brand-symbol"><el-icon><Grid /></el-icon></span><span class="brand-copy"><strong>{{ brandTitle }}</strong><small>{{ current?.label || $t('工作空间') }}</small></span></button>
      <nav class="site-identity-links" :aria-label="$t('常用入口')"><button v-for="item in identityEntries" :key="item.id" type="button" :class="{ active: current?.id === item.id }" :aria-current="current?.id === item.id ? 'page' : undefined" @click="navigate(item.path)">{{ item.label }}</button></nav>
      <nav v-if="showPrimary" class="primary-navigation" :aria-label="$t('主导航')">
        <el-menu mode="horizontal" :ellipsis="false" class="primary-menu" :default-active="current?.id || ''">
          <template v-for="entry in primaryEntries" :key="entry.id">
            <el-sub-menu v-if="entry.type === 'submenu'" :index="entry.id" popper-class="workspace-nav-popper" :class="{ 'section-active': current?.parentId === entry.id }"><template #title><el-icon><component :is="resolveIcon(entry.icon)" /></el-icon><span>{{ entry.label }}</span></template><el-menu-item v-for="child in entry.items" :key="child.id" :index="child.id" @click="navigate(child.path)">{{ child.label }}</el-menu-item></el-sub-menu>
            <el-menu-item v-else :index="entry.id" @click="navigate(entry.path)"><span>{{ entry.label }}</span></el-menu-item>
          </template>
        </el-menu>
      </nav>
      <div class="header-actions">
        <button type="button" class="launcher-button" :aria-label="$t('打开全部功能')" @click="openLauncher"><el-icon><Search /></el-icon><span>{{ $t('全部功能') }}</span><kbd>Ctrl K</kbd></button>
        <button type="button" class="icon-button message-button" :class="{ 'is-current': current?.id === 'chat' }" :aria-label="unread ? $t('未读消息 {0}', [unread]) : $t('消息')" @click="navigate('/chat')"><el-icon><ChatDotRound /></el-icon><span v-if="unread" class="message-count">{{ unread > 99 ? '99+' : unread }}</span></button>
        <el-popover v-model:visible="accountOpen" placement="bottom-end" :width="260" trigger="click" popper-class="workspace-account-popper">
          <template #reference><button type="button" class="account-trigger" :aria-label="$t('打开账号菜单')" :aria-expanded="accountOpen"><el-avatar :size="32" :src="avatarUrl || '/default-avatar.svg'" /><el-icon class="account-chevron"><ArrowDown /></el-icon></button></template>
          <div class="account-card"><div class="account-summary"><strong>{{ username }}</strong><span>{{ $t(advanced ? '高级用户' : '普通用户') }}</span></div><nav :aria-label="$t('账号导航')"><button type="button" @click="profile"><el-icon><User /></el-icon>{{ $t('个人资料') }}<el-icon class="account-arrow"><ArrowRight /></el-icon></button><button type="button" @click="navigate('/appearance')"><el-icon><Brush /></el-icon>{{ $t('个性化样式') }}</button><button v-if="advanced" type="button" @click="navigate('/manage')"><el-icon><Setting /></el-icon>{{ $t('管理后台') }}</button><button type="button" @click="navigate('/changelog')"><el-icon><Clock /></el-icon>{{ $t('更新日志') }}</button><button type="button" @click="navigate('/guide')"><el-icon><QuestionFilled /></el-icon>{{ $t('网站指南') }}</button></nav><div class="account-language"><span>{{ $t('显示语言') }}</span><LanguageSwitcher /></div><button type="button" class="account-logout" @click="signOut"><el-icon><SwitchButton /></el-icon>{{ $t('退出登录') }}</button></div>
        </el-popover>
      </div>
    </div>
    <nav class="mobile-quick-links" :aria-label="$t('常用入口')"><button v-for="item in identityEntries" :key="item.id" type="button" :class="{ active: current?.id === item.id }" :aria-current="current?.id === item.id ? 'page' : undefined" @click="navigate(item.path)"><el-icon><Document v-if="item.id === 'blog'" /><Grid v-else-if="item.id === 'plugins'" /><User v-else /></el-icon>{{ item.id === 'plugins' ? $t('插件') : item.label }}</button><button type="button" :aria-label="$t('网站导航')" @click="mobileMenuOpen = true"><el-icon><Menu /></el-icon>{{ $t('导航') }}</button></nav>
    <el-drawer v-model="mobileMenuOpen" :title="$t('网站导航')" direction="ltr" size="300px" class="workspace-mobile-drawer"><div class="drawer-shortcuts"><button v-for="item in identityEntries" :key="item.id" type="button" :class="{ active: current?.id === item.id }" @click="navigate(item.path)">{{ item.label }}<el-icon><ArrowRight /></el-icon></button></div><el-menu class="mobile-full-menu" :default-active="current?.id || ''" unique-opened><template v-for="entry in drawerEntries" :key="entry.id"><el-sub-menu v-if="entry.type === 'submenu'" :index="entry.id"><template #title><el-icon><component :is="resolveIcon(entry.icon)" /></el-icon>{{ entry.label }}</template><el-menu-item v-for="child in entry.items" :key="child.id" :index="child.id" @click="navigate(child.path)">{{ child.label }}</el-menu-item></el-sub-menu><el-menu-item v-else :index="entry.id" @click="navigate(entry.path)"><el-icon><component :is="resolveIcon(entry.icon)" /></el-icon>{{ entry.label }}</el-menu-item></template></el-menu><div class="drawer-language"><LanguageSwitcher /></div></el-drawer>
    <div v-if="timerActive || alarmActive || stopwatchActive" class="running-tools" :aria-label="$t('正在运行')"><span class="running-label">{{ $t('正在运行') }}</span><button v-if="timerActive" type="button" @click="navigate('/timer')"><el-icon><Timer /></el-icon>{{ $t('倒计时') }}<strong>{{ timerText }}</strong></button><button v-if="stopwatchActive" type="button" @click="navigate('/timer')"><el-icon><Timer /></el-icon>{{ $t('秒表') }}<strong>{{ stopwatchText }}</strong></button><button v-if="alarmActive" class="alarm-action" type="button" @click="$emit('stop-alarm')"><span class="alarm-dot" />{{ $t('停止提醒') }}</button></div>
    <el-dialog v-model="launcherOpen" :title="$t('全部功能')" width="min(920px, 94vw)" align-center class="workspace-launcher" @opened="focusSearch">
      <div class="launcher-search"><el-input ref="searchInput" v-model="query" :placeholder="$t('搜索功能名称或用途…')" :prefix-icon="Search" :aria-label="$t('搜索网站功能')" clearable /><span>{{ $t('共 {0} 个功能', [featureCount]) }}</span></div>
      <div class="launcher-sections"><p v-if="!sections.length" class="launcher-empty" role="status">{{ $t('没有找到匹配的功能，试试其他关键词。') }}</p><section v-for="section in sections" :key="section.id" :aria-label="section.label"><h2>{{ section.label }}<span>{{ section.items.length }}</span></h2><div class="launcher-grid"><button v-for="item in section.items" :key="item.id" type="button" class="launcher-item" :class="{ 'is-current': current?.id === item.id }" :aria-current="current?.id === item.id ? 'page' : undefined" @click="navigate(item.path)"><span class="launcher-item-icon"><el-icon><component :is="resolveIcon(item.icon)" /></el-icon></span><span class="launcher-item-copy"><strong>{{ item.label }}</strong><small>{{ $t(navigationDescriptions[item.id] || '') }}</small></span><el-icon class="launcher-item-arrow"><ArrowRight /></el-icon></button></div></section></div>
      <template #footer><div class="launcher-footer"><span>{{ $t('仅展示当前账号可用的功能') }}</span><button type="button" @click="navigate('/plugins')">{{ $t('管理我的工具') }}<el-icon><ArrowRight /></el-icon></button></div></template>
    </el-dialog>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { t } from '@/i18n'
import { Document, Menu, Location, Setting, User, Monitor, EditPen, Reading, Grid, Search, ChatDotRound, ArrowDown, ArrowRight, Brush, Clock, QuestionFilled, SwitchButton, Timer } from '@element-plus/icons-vue'
import { prominentNavigation, primaryNavigation, navigationSections, currentNavigation, navigationDescriptions } from '@/utils/workspaceNavigation'

const props = defineProps({ entries: { type: Array, default: () => [] }, brandTitle: String, username: String, avatarUrl: String, advanced: Boolean, unread: { type: Number, default: 0 }, timerActive: Boolean, alarmActive: Boolean, stopwatchActive: Boolean, timerText: String, stopwatchText: String })
const emit = defineEmits(['navigate', 'profile', 'logout', 'stop-alarm'])
const route = useRoute(), accountOpen = ref(false), launcherOpen = ref(false), query = ref(''), searchInput = ref(null)
const mobileMenuOpen = ref(false)
const width = ref(typeof window === 'undefined' ? 1280 : window.innerWidth)
const showPrimary = computed(() => width.value >= 1050)
const identityEntries = computed(() => prominentNavigation(props.entries))
const drawerEntries = computed(() => props.entries.filter(item => !identityEntries.value.some(shortcut => shortcut.id === item.id)))
const primaryEntries = computed(() => primaryNavigation(drawerEntries.value, width.value >= 1480 ? 3 : width.value >= 1240 ? 2 : 1))
const current = computed(() => currentNavigation(props.entries, route.path))
const sections = computed(() => navigationSections(props.entries, query.value, t))
const featureCount = computed(() => sections.value.reduce((sum, section) => sum + section.items.length, 0))
const icons = { Document, IconMenu: Menu, Location, Setting, User, Monitor, EditPen, Reading }
const resolveIcon = name => icons[name] || Grid
function navigate(path) { accountOpen.value = false; launcherOpen.value = false; mobileMenuOpen.value = false; emit('navigate', path) }
function profile() { accountOpen.value = false; emit('profile') }
function signOut() { accountOpen.value = false; emit('logout') }
async function focusSearch() { await nextTick(); searchInput.value?.focus() }
function openLauncher() { accountOpen.value = false; query.value = ''; launcherOpen.value = true }
function resize() { width.value = window.innerWidth }
function shortcuts(event) {
  if (event.key === 'Escape' && accountOpen.value) { accountOpen.value = false; return }
  if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k' || event.altKey) return
  if (!launcherOpen.value && event.target?.closest?.('input, textarea, [contenteditable="true"], .xterm')) return
  event.preventDefault()
  if (!launcherOpen.value) openLauncher(); else focusSearch()
}
onMounted(() => { window.addEventListener('resize', resize); window.addEventListener('keydown', shortcuts) })
onBeforeUnmount(() => { window.removeEventListener('resize', resize); window.removeEventListener('keydown', shortcuts) })
</script>

<style scoped>
.workspace-header { flex-shrink: 0; background: var(--app-header-bg); border-bottom: 1px solid var(--app-header-border); backdrop-filter: blur(18px); position: relative; z-index: 10; }
.header-row { height: 68px; display: flex; align-items: center; gap: 24px; padding: 0 28px; }
button { font: inherit; color: var(--app-text-main); cursor: pointer; } .workspace-brand { flex-shrink: 0; max-width: 235px; min-width: 0; display: flex; align-items: center; gap: 11px; padding: 0; background: none; border: 0; text-align: left; }
.brand-symbol { width: 34px; height: 34px; border-radius: 10px; background: var(--app-accent-soft); color: var(--app-accent); display: grid; place-items: center; font-size: 19px; flex-shrink: 0; }
.brand-copy { min-width: 0; display: grid; gap: 4px; } .brand-copy strong { font-size: calc(15px * var(--app-font-scale)); font-weight: 650; color: var(--app-text-strong); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; letter-spacing: -.3px; } .brand-copy small { font-size: 11px; line-height: 1; color: var(--app-text-muted); }
.primary-navigation { flex: 1; min-width: 0; } .primary-menu { --el-menu-horizontal-height: 42px; --el-menu-bg-color: transparent; --el-menu-text-color: var(--app-text-muted); --el-menu-active-color: var(--app-accent); --el-menu-hover-bg-color: var(--app-surface-soft); border: 0; gap: 3px; background: transparent; }
:deep(.primary-menu > .el-menu-item), :deep(.primary-menu > .el-sub-menu > .el-sub-menu__title) { border: 0 !important; border-radius: 8px; padding: 0 13px; font-size: calc(13px * var(--app-font-scale)); gap: 4px; } :deep(.primary-menu > .el-menu-item.is-active), :deep(.primary-menu > .section-active > .el-sub-menu__title) { background: var(--app-accent-soft); color: var(--app-accent); } :deep(.primary-menu .el-icon) { font-size: 16px; margin-right: 3px; } :deep(.primary-menu .el-sub-menu__icon-arrow) { margin-left: 5px; }
.header-actions { margin-left: auto; display: flex; align-items: center; gap: 12px; flex-shrink: 0; } .icon-button, .account-trigger { min-width: 36px; height: 36px; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 9px; background: transparent; color: var(--app-text-muted); font-size: 19px; padding: 0 7px; } .icon-button:hover, .account-trigger:hover { background: var(--app-surface-soft); color: var(--app-text-main); } .mobile-menu { display: none; }
.launcher-button { height: 35px; padding: 0 10px; display: inline-flex; align-items: center; gap: 8px; background: var(--app-surface); border: 1px solid var(--app-header-border); border-radius: 8px; font-size: 12px; color: var(--app-text-muted); white-space: nowrap; } .launcher-button:hover { color: var(--app-accent); border-color: var(--app-accent); } kbd { margin-left: 8px; font: inherit; font-size: 10px; padding: 3px 4px; border-radius: 4px; background: var(--app-surface-soft); color: var(--app-text-muted); }
.message-button { position: relative; } .message-button.is-current { color: var(--app-accent); } .message-count { position: absolute; right: -5px; top: -3px; background: var(--app-accent); color: var(--app-button-text); min-width: 15px; height: 15px; padding: 0 3px; border: 2px solid var(--app-header-bg); border-radius: 20px; font-size: 9px; display: grid; place-items: center; font-weight: 650; }
.account-trigger { gap: 7px; height: 40px; padding-left: 4px; } .account-trigger :deep(.el-avatar) { border: 1px solid var(--app-header-border); } .account-chevron { font-size: 11px; }
.running-tools { display: flex; align-items: center; gap: 12px; padding: 7px 28px; border-top: 1px solid var(--app-header-border); overflow: auto; scrollbar-width: none; } .running-label { font-size: 11px; color: var(--app-text-muted); white-space: nowrap; } .running-tools button { flex-shrink: 0; display: flex; align-items: center; gap: 8px; font-size: 11px; border: 0; background: var(--app-surface-soft); color: var(--app-accent); border-radius: 6px; padding: 5px 9px; } .running-tools strong { font: 600 11px ui-monospace, monospace; } .running-tools .alarm-action { color: var(--el-color-danger); } .alarm-dot { width: 5px; height: 5px; border-radius: 50%; background: currentColor; }
button:focus-visible { outline: 2px solid var(--app-accent); outline-offset: 3px; }
@media (max-width: 1239px) { .header-row { gap: 18px; padding: 0 20px; } .workspace-brand { max-width: 200px; } .launcher-button kbd { display: none; } }
@media (max-width: 1049px) { .workspace-brand { max-width: 320px; } .header-actions { gap: 10px; } }
@media (max-width: 640px) { .header-row { height: 62px; padding: env(safe-area-inset-top) 14px 0; gap: 9px; } .mobile-menu { display: inline-flex; flex-shrink: 0; } .workspace-brand { flex: 1; max-width: none; gap: 8px; } .brand-symbol { display: none; } .brand-copy strong { font-size: 14px; } .brand-copy small { font-size: 10px; } .header-actions { gap: 6px; } .launcher-button { display: none; } .account-chevron { display: none; } .running-tools { padding: 6px 14px; gap: 7px; } .running-label { display: none; } }

.site-identity-links { display: flex; gap: 4px; flex-shrink: 0; }
.site-identity-links button, .mobile-quick-links button { border: 0; background: transparent; color: var(--app-text-muted); padding: 10px 13px; border-radius: 8px; font-size: 13px; white-space: nowrap; }
.site-identity-links button.active, .site-identity-links button:hover, .mobile-quick-links button.active { color: var(--app-accent); background: var(--app-accent-soft); }
.mobile-quick-links { display: none; }
@media (min-width: 768px) and (max-width: 1049px) { .workspace-brand { max-width: 200px; } .header-row { gap: 12px; } }
@media (min-width: 768px) and (max-width: 900px) { .launcher-button > span { display: none; } }
@media (max-width: 767px) {
  .site-identity-links, .launcher-button { display: none; }
  .mobile-menu { display: inline-flex; flex-shrink: 0; }
  .header-row { height: 60px; padding: env(safe-area-inset-top) 14px 0; gap: 9px; }
  .workspace-brand { flex: 1; min-width: 0; max-width: none; }
  .brand-copy { overflow: hidden; } .brand-symbol, .account-chevron { display: none; }
  .mobile-quick-links { display: flex; align-items: center; gap: 6px; padding: 3px 14px 9px; border-top: 1px solid var(--app-header-border); }
  .mobile-quick-links button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 42px; flex: 1; padding: 8px; }
}

</style>

<style>
.workspace-nav-popper, .workspace-account-popper.el-popover { background: var(--app-surface-strong) !important; border: 1px solid var(--app-header-border) !important; border-radius: 12px !important; box-shadow: 0 16px 45px rgba(0, 0, 0, .16) !important; color: var(--app-text-main); }
.workspace-nav-popper, .workspace-nav-popper .el-menu {
  --el-menu-bg-color: var(--app-surface-strong);
  --el-menu-text-color: var(--app-text-main);
  --el-menu-active-color: var(--app-accent);
  --el-menu-hover-text-color: var(--app-accent);
  --el-menu-hover-bg-color: var(--app-accent-soft);
  --el-menu-item-hover-fill: var(--app-accent-soft);
  --el-fill-color-blank: var(--app-surface-strong);
}
.workspace-nav-popper .el-menu { background: var(--app-surface-strong) !important; padding: 6px; border-radius: 10px; min-width: 185px; }
.workspace-nav-popper .el-menu-item, .workspace-nav-popper .el-sub-menu__title { background: var(--app-surface-strong) !important; color: var(--app-text-main) !important; border-radius: 7px; height: 42px; line-height: 42px; font-size: calc(13px * var(--app-font-scale)); }
.workspace-nav-popper .el-menu-item:not(.is-disabled):hover, .workspace-nav-popper .el-menu-item:not(.is-disabled):focus, .workspace-nav-popper .el-menu-item.is-active, .workspace-nav-popper .el-sub-menu__title:hover { background: var(--app-accent-soft) !important; color: var(--app-accent) !important; }
.workspace-nav-popper .el-menu-item:focus-visible { outline: 2px solid var(--app-accent); outline-offset: -2px; }
.workspace-nav-popper .el-popper__arrow::before { background: var(--app-surface-strong) !important; border-color: var(--app-header-border) !important; }
.workspace-account-popper.el-popover { padding: 8px; } .account-card button { width: 100%; border: 0; background: none; display: flex; align-items: center; gap: 11px; padding: 10px 11px; text-align: left; font: inherit; font-size: 13px; color: var(--app-text-main); cursor: pointer; border-radius: 7px; } .account-card button:hover { background: var(--app-surface-soft); } .account-card button:focus-visible { outline: 2px solid var(--app-accent); outline-offset: -2px; } .account-summary { display: grid; gap: 5px; padding: 12px 11px 15px; border-bottom: 1px solid var(--app-header-border); margin-bottom: 6px; } .account-summary strong { font-size: 14px; overflow-wrap: anywhere; } .account-summary span { font-size: 11px; color: var(--app-text-muted); } .account-arrow { margin-left: auto; color: var(--app-text-muted); } .account-language { display: flex; align-items: center; justify-content: space-between; padding: 12px 11px; margin-top: 6px; border-top: 1px solid var(--app-header-border); font-size: 12px; color: var(--app-text-muted); } .account-card .account-logout { color: var(--el-color-danger); margin-top: 3px; }
.account-language { flex-wrap: wrap; gap: 8px; } .account-language .language-control label > span { display: none; } .account-language .language-control select { max-width: 125px; font-size: 11px; padding: 6px; }
.workspace-launcher.el-dialog { background: var(--app-surface-strong); border: 1px solid var(--app-header-border); border-radius: 16px; padding: 24px; box-shadow: 0 24px 80px rgba(0, 0, 0, .22); } .workspace-launcher .el-dialog__title { font-size: 19px; font-weight: 600; color: var(--app-text-strong); } .workspace-launcher .el-dialog__body { padding: 8px 0 0; } .launcher-search { display: flex; align-items: center; gap: 20px; padding-bottom: 20px; } .launcher-search > span { font-size: 11px; color: var(--app-text-muted); white-space: nowrap; } .launcher-search .el-input__wrapper { min-height: 42px; border-radius: 9px !important; } .launcher-sections { max-height: min(540px, calc(80dvh - 180px)); overflow: auto; padding-right: 3px; scrollbar-width: thin; } .launcher-sections section + section { margin-top: 23px; } .launcher-sections h2 { font-size: 12px; font-weight: 500; color: var(--app-text-muted); display: flex; align-items: center; gap: 8px; margin: 0 0 10px; } .launcher-sections h2 span { font-size: 10px; opacity: .7; } .launcher-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.launcher-item { display: flex; align-items: center; gap: 11px; min-width: 0; padding: 13px 12px; border: 1px solid var(--app-header-border); background: var(--app-surface); border-radius: 10px; font: inherit; text-align: left; color: var(--app-text-main); cursor: pointer; transition: border-color .15s, background .15s; } .launcher-item:hover, .launcher-item.is-current { background: var(--app-accent-soft); border-color: var(--app-accent); } .launcher-item:focus-visible { outline: 2px solid var(--app-accent); outline-offset: -2px; } .launcher-item-icon { width: 31px; height: 31px; flex-shrink: 0; display: grid; place-items: center; color: var(--app-accent); background: var(--app-surface-soft); border-radius: 8px; font-size: 16px; } .launcher-item-copy { min-width: 0; flex: 1; display: grid; gap: 5px; } .launcher-item-copy strong { font-size: 13px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .launcher-item-copy small { font-size: 10px; line-height: 1.6; color: var(--app-text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .launcher-item-arrow { font-size: 10px; color: var(--app-text-muted); } .launcher-empty { text-align: center; padding: 36px 10px; color: var(--app-text-muted); font-size: 13px; } .launcher-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 16px; margin-top: 8px; border-top: 1px solid var(--app-header-border); } .launcher-footer span { font-size: 11px; color: var(--app-text-muted); } .launcher-footer button { display: flex; align-items: center; gap: 8px; border: 0; background: none; padding: 5px 0; color: var(--app-accent); font: inherit; font-size: 12px; cursor: pointer; }
@media (max-width: 720px) { .launcher-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .workspace-launcher.el-dialog { padding: 20px 16px; } .launcher-search { gap: 10px; } }
@media (max-width: 460px) { .launcher-grid { grid-template-columns: 1fr; } .launcher-search > span { display: none; } .launcher-item { padding: 10px 12px; } .launcher-item-copy small { white-space: normal; } .launcher-footer > span { max-width: 150px; line-height: 1.6; } }
@media (prefers-reduced-motion: reduce) { .launcher-item { transition: none; } }
</style>

<style>
.workspace-mobile-drawer { background: var(--app-surface-strong); color: var(--app-text-main); }
.workspace-mobile-drawer .el-drawer__header { margin-bottom: 0; padding: 22px 20px; color: var(--app-text-strong); border-bottom: 1px solid var(--app-header-border); }
.workspace-mobile-drawer .el-drawer__body { padding: 14px 12px 24px; overscroll-behavior: contain; }
.drawer-shortcuts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 14px; }
.drawer-shortcuts button { display: flex; justify-content: space-between; align-items: center; min-height: 48px; padding: 12px; border: 1px solid var(--app-header-border); background: var(--app-surface-soft); border-radius: 10px; color: var(--app-text-main); font: inherit; cursor: pointer; }
.drawer-shortcuts button.active { color: var(--app-accent); border-color: var(--app-accent); }
.mobile-full-menu { background: transparent; border: 0; --el-menu-bg-color: transparent; --el-menu-text-color: var(--app-text-main); --el-menu-hover-bg-color: var(--app-accent-soft); --el-menu-active-color: var(--app-accent); }
.mobile-full-menu .el-menu-item, .mobile-full-menu .el-sub-menu__title { min-height: 46px; border-radius: 8px; font-size: 14px; }
.mobile-full-menu .el-menu-item.is-active { background: var(--app-accent-soft); }
.drawer-language { margin-top: 16px; padding: 18px 8px 0; border-top: 1px solid var(--app-header-border); }
</style>

<style>
.drawer-shortcuts button:last-child:nth-child(odd) { grid-column: 1 / -1; }
</style>

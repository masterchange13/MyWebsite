<template>
  <div class="site-settings-page">
    <section class="hero">
      <div>
        <div class="eyebrow">{{ $t("Website Config") }}</div>
        <h1>{{ $t("网站基本配置") }}</h1>
        <p>{{ $t("统一登录页和主界面的视觉风格，并调整顶部功能顺序。") }}</p>
        <p>{{ $t('这里修改全站默认配置。') }} <router-link to="/appearance">{{ $t('前往个人样式设置') }}</router-link></p>
        <div class="save-status">{{ $t(saveStatus) }}</div>
      </div>
      <el-button type="primary" @click="resetDefaults">{{ $t("恢复默认") }}</el-button>
    </section>

    <div class="settings-grid">
      <el-card class="settings-card" shadow="always">
        <template #header>
          <div class="card-title">{{ $t("基础信息") }}</div>
        </template>
        <el-form label-width="110px" class="settings-form">
          <el-form-item :label="$t('Language')"><div><LanguageSwitcher /><p>{{ $t('登录后语言偏好保存在账号中，在其他设备登录也会生效。') }}</p></div></el-form-item>
          <el-form-item :label="$t(&quot;网站标题&quot;)">
            <el-input v-model="websiteSettings.siteTitle" :placeholder="$t(&quot;显示在主界面顶部&quot;)" />
          </el-form-item>
          <el-form-item :label="$t(&quot;登录标题&quot;)">
            <el-input v-model="websiteSettings.loginTitle" :placeholder="$t(&quot;显示在登录页左侧&quot;)" />
          </el-form-item>
          <el-form-item :label="$t(&quot;登录副标题&quot;)">
            <el-input v-model="websiteSettings.loginSlogan" :placeholder="$t(&quot;显示在登录页左侧说明区域&quot;)" />
          </el-form-item>
          <el-form-item :label="$t(&quot;背景动效&quot;)">
            <el-switch v-model="websiteSettings.showPetals" />
          </el-form-item>
        </el-form>
      </el-card>

      <el-card class="settings-card" shadow="always">
        <template #header>
          <div class="card-title">{{ $t("主题") }}</div>
        </template>
        <div class="theme-list">
          <button
            v-for="theme in themeOptions"
            :key="theme.id"
            type="button"
            class="theme-card"
            :class="{ active: websiteSettings.theme === theme.id }"
            @click="websiteSettings.setTheme(theme.id)"
          >
            <div class="theme-swatches">
              <span v-for="color in theme.preview" :key="color" :style="{ background: color }"></span>
            </div>
            <div class="theme-name">{{ theme.name }}</div>
            <div class="theme-desc">{{ theme.description }}</div>
          </button>
        </div>
      </el-card>

      <el-card class="settings-card" shadow="always">
        <template #header>
          <div class="card-title">{{ $t("样式细节") }}</div>
        </template>
        <div class="style-groups">
          <div class="style-group">
            <div class="style-label">{{ $t("布局密度") }}</div>
            <div class="option-list">
              <button
                v-for="item in densityOptions"
                :key="item.id"
                type="button"
                class="option-chip"
                :class="{ active: websiteSettings.density === item.id }"
                @click="websiteSettings.density = item.id"
              >
                <span class="option-chip-name">{{ item.name }}</span>
                <span class="option-chip-desc">{{ item.description }}</span>
              </button>
            </div>
          </div>

          <div class="style-group">
            <div class="style-label">{{ $t("面板质感") }}</div>
            <div class="option-list">
              <button
                v-for="item in surfaceStyleOptions"
                :key="item.id"
                type="button"
                class="option-chip"
                :class="{ active: websiteSettings.surfaceStyle === item.id }"
                @click="websiteSettings.surfaceStyle = item.id"
              >
                <span class="option-chip-name">{{ item.name }}</span>
                <span class="option-chip-desc">{{ item.description }}</span>
              </button>
            </div>
          </div>

          <div class="style-group">
            <div class="style-label">{{ $t("圆角风格") }}</div>
            <div class="option-list">
              <button
                v-for="item in cornerStyleOptions"
                :key="item.id"
                type="button"
                class="option-chip"
                :class="{ active: websiteSettings.cornerStyle === item.id }"
                @click="websiteSettings.cornerStyle = item.id"
              >
                <span class="option-chip-name">{{ item.name }}</span>
                <span class="option-chip-desc">{{ item.description }}</span>
              </button>
            </div>
          </div>

          <div class="style-group">
            <div class="style-label">{{ $t("字体比例") }}</div>
            <div class="option-list">
              <button
                v-for="item in fontScaleOptions"
                :key="item.id"
                type="button"
                class="option-chip"
                :class="{ active: websiteSettings.fontScale === item.id }"
                @click="websiteSettings.fontScale = item.id"
              >
                <span class="option-chip-name">{{ item.name }}</span>
                <span class="option-chip-desc">{{ item.description }}</span>
              </button>
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="settings-card nav-card" shadow="always">
        <template #header>
          <div class="card-title">{{ $t("顶部功能顺序") }}</div>
        </template>
        <div class="sort-list">
          <div v-for="(item, index) in orderedTopLevelItems" :key="item.id" class="sort-row">
            <div>
              <div class="sort-label">{{ item.label }}</div>
              <div class="sort-sub">{{ item.type === 'submenu' ? $t("一级菜单") : $t("直接入口") }}</div>
            </div>
            <div class="sort-actions">
              <el-button circle size="small" :disabled="index === 0" @click="websiteSettings.moveTopLevelItem(index, 'up')">
                <el-icon><ArrowUp /></el-icon>
              </el-button>
              <el-button circle size="small" :disabled="index === orderedTopLevelItems.length - 1" @click="websiteSettings.moveTopLevelItem(index, 'down')">
                <el-icon><ArrowDown /></el-icon>
              </el-button>
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="settings-card nav-card" shadow="always">
        <template #header>
          <div class="card-title">{{ $t("Media Hub 顺序") }}</div>
        </template>
        <div class="sort-list">
          <div v-for="(item, index) in orderedMediaItems" :key="item.id" class="sort-row">
            <div>
              <div class="sort-label">{{ item.label }}</div>
              <div class="sort-sub">{{ item.path }}</div>
            </div>
            <div class="sort-actions">
              <el-button circle size="small" :disabled="index === 0" @click="websiteSettings.moveSubmenuItem('media', index, 'up')">
                <el-icon><ArrowUp /></el-icon>
              </el-button>
              <el-button circle size="small" :disabled="index === orderedMediaItems.length - 1" @click="websiteSettings.moveSubmenuItem('media', index, 'down')">
                <el-icon><ArrowDown /></el-icon>
              </el-button>
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="settings-card nav-card" shadow="always">
        <template #header>
          <div class="card-title">{{ $t("Tools 顺序") }}</div>
        </template>
        <div class="sort-list">
          <div v-for="(item, index) in orderedToolItems" :key="item.id" class="sort-row">
            <div>
              <div class="sort-label">{{ item.label }}</div>
              <div class="sort-sub">{{ item.path }}</div>
            </div>
            <div class="sort-actions">
              <el-button circle size="small" :disabled="index === 0" @click="websiteSettings.moveSubmenuItem('tools', index, 'up')">
                <el-icon><ArrowUp /></el-icon>
              </el-button>
              <el-button circle size="small" :disabled="index === orderedToolItems.length - 1" @click="websiteSettings.moveSubmenuItem('tools', index, 'down')">
                <el-icon><ArrowDown /></el-icon>
              </el-button>
            </div>
          </div>
        </div>
      </el-card>
      <el-card class="settings-card nav-card" shadow="always">
        <template #header><div class="card-title">{{ $t("Entertainment 顺序") }}</div></template>
        <div class="sort-list">
          <div v-for="(item, index) in orderedEntertainmentItems" :key="item.id" class="sort-row">
            <div><div class="sort-label">{{ item.label }}</div><div class="sort-sub">{{ item.path }}</div></div>
            <div class="sort-actions">
              <el-button circle size="small" :disabled="index === 0" @click="websiteSettings.moveSubmenuItem('entertainment', index, 'up')"><el-icon><ArrowUp /></el-icon></el-button>
              <el-button circle size="small" :disabled="index === orderedEntertainmentItems.length - 1" @click="websiteSettings.moveSubmenuItem('entertainment', index, 'down')"><el-icon><ArrowDown /></el-icon></el-button>
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { t as uiText } from '@/i18n'

import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { ArrowDown, ArrowUp } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useWebsiteSettingsStore } from '@/stores/websiteSettingsStore'
import {
  cornerStyleOptions,
  densityOptions,
  fontScaleOptions,
  getOrderedSubmenuItems,
  getOrderedTopLevelMenu,
  surfaceStyleOptions,
  themeOptions
} from '@/utils/siteSettings'

const websiteSettings = useWebsiteSettingsStore()
const saveTimer = ref(null)
const saveStatus = ref(uiText("已从数据库加载配置"))
const suspendAutoSave = ref(false)

const orderedTopLevelItems = computed(() =>
  getOrderedTopLevelMenu(websiteSettings.topLevelOrder, websiteSettings.submenuOrders).map(({ items, ...rest }) => rest)
)
const orderedMediaItems = computed(() => getOrderedSubmenuItems('media', websiteSettings.submenuOrders.media))
const orderedToolItems = computed(() => getOrderedSubmenuItems('tools', websiteSettings.submenuOrders.tools))
const orderedEntertainmentItems = computed(() => getOrderedSubmenuItems('entertainment', websiteSettings.submenuOrders.entertainment))
const settingsSignature = computed(() => JSON.stringify({
  siteTitle: websiteSettings.siteTitle,
  loginTitle: websiteSettings.loginTitle,
  loginSlogan: websiteSettings.loginSlogan,
  theme: websiteSettings.theme,
  density: websiteSettings.density,
  surfaceStyle: websiteSettings.surfaceStyle,
  cornerStyle: websiteSettings.cornerStyle,
  fontScale: websiteSettings.fontScale,
  showPetals: websiteSettings.showPetals,
  topLevelOrder: websiteSettings.topLevelOrder,
  submenuOrders: websiteSettings.submenuOrders
}))

const persistSettings = async () => {
  saveStatus.value = uiText("正在保存到数据库...")
  suspendAutoSave.value = true
  try {
    const res = await websiteSettings.saveSettings()
    if (res?.code === 200) {
      saveStatus.value = uiText("已保存到数据库")
      return
    }
    saveStatus.value = uiText("保存失败")
  } catch (_error) {
    saveStatus.value = uiText("保存失败")
    ElMessage.error(uiText("网站配置保存失败"))
  } finally {
    suspendAutoSave.value = false
  }
}

const scheduleSave = () => {
  if (saveTimer.value) clearTimeout(saveTimer.value)
  saveStatus.value = uiText("等待保存...")
  saveTimer.value = setTimeout(() => {
    persistSettings()
  }, 500)
}

watch(
  settingsSignature,
  () => {
    if (!websiteSettings.loaded || suspendAutoSave.value || websiteSettings.saving) return
    scheduleSave()
  }
)

const resetDefaults = async () => {
  suspendAutoSave.value = true
  websiteSettings.resetDefaults()
  await persistSettings()
}

onBeforeUnmount(() => {
  if (saveTimer.value) clearTimeout(saveTimer.value)
})
</script>

<style scoped>
.site-settings-page {
  padding: var(--app-page-padding);
  display: flex;
  flex-direction: column;
  gap: var(--app-page-gap);
}

.hero {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: var(--app-page-gap);
  padding: var(--app-card-padding);
  border: 1px solid var(--cyber-border);
  border-radius: var(--app-radius-lg);
  background:
    linear-gradient(135deg, var(--app-surface-soft) 0%, transparent 55%),
    linear-gradient(160deg, var(--app-surface-strong) 0%, var(--app-surface) 100%);
}

.eyebrow {
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--app-accent-strong);
  margin-bottom: 8px;
}

.hero h1 {
  margin: 0;
  font-size: 34px;
  color: var(--app-text-strong);
}

.hero p {
  margin: 8px 0 0;
  color: var(--app-text-soft);
}

.save-status {
  margin-top: 10px;
  font-size: 13px;
  color: var(--app-text-muted);
}

.settings-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--app-page-gap);
}

.settings-card {
  min-height: 100%;
}

.card-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--app-text-strong);
}

.settings-form :deep(.el-form-item__label) {
  color: var(--app-text-muted);
}

.theme-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.style-groups {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.style-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.style-label {
  font-size: 14px;
  font-weight: 700;
  color: var(--app-text-strong);
}

.option-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.option-chip {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-start;
  border: 1px solid var(--cyber-border);
  border-radius: var(--app-radius-md);
  padding: 12px 14px;
  background: linear-gradient(180deg, var(--app-surface) 0%, var(--app-surface-strong) 100%);
  color: var(--app-text-main);
  cursor: pointer;
  transition: border-color 0.16s ease, transform 0.16s ease, box-shadow 0.16s ease;
}

.option-chip:hover,
.option-chip.active {
  border-color: var(--app-accent);
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.14);
}

.option-chip-name {
  font-size: 14px;
  font-weight: 700;
}

.option-chip-desc {
  font-size: 12px;
  line-height: 1.5;
  color: var(--app-text-soft);
}

.theme-card {
  width: 100%;
  border: 1px solid var(--cyber-border);
  border-radius: 18px;
  padding: 16px;
  background: linear-gradient(180deg, var(--app-surface) 0%, var(--app-surface-strong) 100%);
  color: var(--app-text-main);
  text-align: left;
  cursor: pointer;
  transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
}

.theme-card:hover,
.theme-card.active {
  transform: translateY(-2px);
  border-color: var(--app-accent);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.18);
}

.theme-swatches {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
}

.theme-swatches span {
  width: 22px;
  height: 22px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
}

.theme-name {
  font-size: 16px;
  font-weight: 700;
}

.theme-desc {
  margin-top: 6px;
  font-size: 13px;
  color: var(--app-text-soft);
  line-height: 1.6;
}

.nav-card {
  align-self: start;
}

.sort-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.sort-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
  border: 1px solid var(--cyber-border);
  border-radius: 16px;
  background: linear-gradient(180deg, var(--app-surface) 0%, var(--app-surface-strong) 100%);
}

.sort-label {
  font-size: 15px;
  font-weight: 700;
  color: var(--app-text-strong);
}

.sort-sub {
  margin-top: 4px;
  font-size: 12px;
  color: var(--app-text-soft);
}

.sort-actions {
  display: flex;
  gap: 8px;
}

@media (max-width: 1100px) {
  .settings-grid {
    grid-template-columns: 1fr;
  }

  .theme-list {
    grid-template-columns: 1fr;
  }

  .style-groups {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .site-settings-page {
    padding: var(--app-page-padding);
  }

  .hero {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>

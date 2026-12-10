<template>
  <el-container class="dashboard-shell">
    <WorkspaceHeader
      :entries="menuEntries" :brand-title="brandTitle" :username="username" :avatar-url="userStore.user.avatarUrl" :advanced="userStore.user.isAdvanced" :unread="totalUnread"
      :timer-active="pluginStore.canOpen('/timer') && timerIsRunning" :alarm-active="pluginStore.canOpen('/timer') && timerIsAlarmPlaying" :stopwatch-active="pluginStore.canOpen('/timer') && stopwatchVisible" :timer-text="timerFormatted" :stopwatch-text="stopwatchFormatted"
      @navigate="navigateTo" @profile="toProfile" @logout="logout" @stop-alarm="stopTimerAlarm"
    />
    <el-main class="content-main"><router-view /></el-main>
    <el-footer v-show="title || cover || isPlaying" class="footer">
      <div class="mini-player">
        <div class="cover"><img v-if="cover" :src="cover" alt="" /><el-icon v-else><Headset /></el-icon></div>
        <div class="info"><div class="title">{{ title || $t('正在播放') }}</div><div class="playback-progress"><span>{{ currentTimeFormatted }}</span><AudioProgress :percent="progress" :disabled="!Number.isFinite(duration) || duration <= 0" :label="$t('底部播放器播放进度')" @seek="seekProgress" /><span>{{ durationFormatted }}</span></div></div>
        <div class="controls"><button type="button" :aria-label="$t('上一首')" @click="prevSong"><el-icon><DArrowLeft /></el-icon></button><button type="button" class="play-button" :aria-label="isPlaying ? $t('暂停播放') : $t('播放音乐')" @click="togglePlay"><el-icon><VideoPause v-if="isPlaying" /><VideoPlay v-else /></el-icon></button><button type="button" :aria-label="$t('下一首')" @click="nextSong"><el-icon><DArrowRight /></el-icon></button></div>
        <div class="volume"><el-icon><Headset /></el-icon><el-slider v-model="volume" :min="0" :max="100" :aria-label="$t('播放音量')" /></div>
      </div>
      <audio id="globalAudio" preload="auto" style="display: none"></audio>
    </el-footer>
  </el-container>
</template>

<script setup lang="ts">
import { t as uiText } from '@/i18n'

import { computed, ref, onMounted, onUnmounted, watch } from "vue";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";
import { useUserStore } from "@/stores/userStore";
import { useWebsiteSettingsStore } from "@/stores/websiteSettingsStore";
import { useTimerStore } from "@/stores/timerStore";
import { useChatStore } from "@/stores/chatStore";
import { userApi } from "@/api/userApi";
import * as chatSocket from "@/websocket/chatSocket";
import { playMessageSound, sendNotification, requestNotificationPermission } from "@/utils/notify";
import { getOrderedTopLevelMenu } from "@/utils/siteSettings";
import { Headset, DArrowLeft, DArrowRight, VideoPause, VideoPlay } from "@element-plus/icons-vue";
import WorkspaceHeader from "@/Components/navigation/WorkspaceHeader.vue";
import AudioProgress from '@/Components/music/AudioProgress.vue';
import { seekAudio } from '@/utils/audioSeek';
import { usePluginStore } from '@/stores/pluginStore'
import { installedMenu } from '@/utils/pluginAccess'

const userStore = useUserStore();
const websiteSettings = useWebsiteSettingsStore();
websiteSettings.normalizeOrders()
const username = computed(() => userStore.getUsername());
const router = useRouter();
const brandTitle = computed(() => websiteSettings.siteTitle || uiText("Raspberrypi Console"))

const pluginStore = usePluginStore()
const menuEntries = computed(() => {
  const entries = installedMenu(getOrderedTopLevelMenu(websiteSettings.topLevelOrder, websiteSettings.submenuOrders), pluginStore.permissions)
    .filter(entry => entry.id !== 'siteSettings' || userStore.user.isAdvanced)
  if (userStore.user.isAdvanced) {
    entries.unshift({ id: 'management', type: 'item', label: uiText('管理后台'), icon: 'Setting', path: '/manage', activePaths: ['/manage'] })
  }
  return entries
})

const timerStore = useTimerStore();
const {
  isRunning: timerIsRunning,
  isAlarmPlaying: timerIsAlarmPlaying,
  stopwatchRunning,
  stopwatchElapsedSeconds
} = storeToRefs(timerStore);
const timerFormatted = computed(() => timerStore.formattedRemaining);
const stopwatchFormatted = computed(() => timerStore.formattedStopwatch);
const stopwatchVisible = computed(() => stopwatchRunning.value || stopwatchElapsedSeconds.value > 0);
const stopTimerAlarm = () => timerStore.stopAlarm();

// 在线状态 & 全局消息
const chatStore = useChatStore();
const totalUnread = computed(() => chatStore.getTotalUnreadCount());

// 初始化全局 WebSocket 并处理消息
function initGlobalChat() {
  if (!username.value) return
  chatStore.bindSocketEvents()
  chatSocket.connect(username.value)
  chatStore.startOnlineSync()

  // 监听新消息
  chatSocket.on('message', (msg) => {
    const me = username.value
    const sender = msg.sendUsername
    if (sender === me) return // 自己的消息不通知

    // 判断是否需要通知（不在聊天页或不在和这人聊天）
    const isNew = chatStore.addMessage(msg)
    if (isNew) {
      playMessageSound()
      sendNotification(uiText("{0} 发来消息", [sender]), msg.data || '')
    }
  })
}

// 监听登录态变化：用户登录后立即连接 WebSocket
watch(username, async (newVal) => {
  if (newVal) {
    initGlobalChat()
    try { const response = await userApi.getCurrentUser(); if (username.value === newVal) userStore.setAvatar(response.data?.avatar_url); } catch {}
  }
}, { immediate: true })

const logout = async () => {
  // 关闭 WebSocket，触发服务端 SREM 从在线集合移除
  chatSocket.close();
  chatStore.stopOnlineSync();
  // 清除服务端 session
  try { await userApi.logout(); } catch (e) { /* ignore */ }
  // 清除前端用户状态
  userStore.setUsername('');
  userStore.setUser('', 0);
  timerStore.reset();
  timerStore.resetStopwatch();
  router.push("/");
};

const navigateTo = (path: string) => router.push(path)
const toProfile = async () => {
  try {
    const res = await userApi.getCurrentUser()
    const data = res?.data ?? res
    const id = data?.id ?? data?.user_id
    if (id != null) {
      router.push(`/profile/${encodeURIComponent(String(id))}`)
      return
    }
  } catch {}
  const fallback = username.value ? encodeURIComponent(username.value) : 'me'
  router.push(`/profile/${fallback}`)
};

const audioRef = ref<HTMLAudioElement | null>(null);
const isPlaying = ref(false);
const title = ref<string>("");
const cover = ref<string>("");
const currentTime = ref(0);
const duration = ref(0);
const volume = ref(15);

const currentTimeFormatted = computed(() => {
  const min = Math.floor(currentTime.value / 60);
  const sec = Math.floor(currentTime.value % 60);
  return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
});

const durationFormatted = computed(() => {
  const min = Math.floor(duration.value / 60);
  const sec = Math.floor(duration.value % 60);
  return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
});

const progress = computed(() =>
  duration.value ? (currentTime.value / duration.value) * 100 : 0
);

const syncAudioProgress = () => {
  if (!audioRef.value) return
  currentTime.value = audioRef.value.currentTime
  duration.value = audioRef.value.duration || 0
}

const syncLoadedMetadata = () => {
  if (!audioRef.value) return
  duration.value = audioRef.value.duration || 0
  audioRef.value.volume = volume.value / 100
}

const handleAudioPlay = () => {
  isPlaying.value = true
}

const handleAudioPause = () => {
  isPlaying.value = false
}

const handleGlobalPlayerSong = (e: Event) => {
  const detail = (e as CustomEvent).detail || {}
  title.value = detail.title || ""
  cover.value = detail.cover || ""
}

onMounted(() => {
  timerStore.hydrate()
  requestNotificationPermission()
  audioRef.value = document.getElementById("globalAudio") as HTMLAudioElement | null;
  if (!audioRef.value) return;
  audioRef.value.volume = volume.value / 100;
  audioRef.value.addEventListener("timeupdate", syncAudioProgress);
  audioRef.value.addEventListener("loadedmetadata", syncLoadedMetadata);
  audioRef.value.addEventListener("play", handleAudioPlay);
  audioRef.value.addEventListener("pause", handleAudioPause);
  window.addEventListener("global-player-song", handleGlobalPlayerSong);
});

onUnmounted(() => {
  chatSocket.close()
  chatStore.stopOnlineSync()
  window.removeEventListener("global-player-song", handleGlobalPlayerSong)
  if (!audioRef.value) return
  audioRef.value.removeEventListener("timeupdate", syncAudioProgress)
  audioRef.value.removeEventListener("loadedmetadata", syncLoadedMetadata)
  audioRef.value.removeEventListener("play", handleAudioPlay)
  audioRef.value.removeEventListener("pause", handleAudioPause)
})

watch(volume, (val) => {
  if (audioRef.value) audioRef.value.volume = val / 100;
}, { immediate: true });

const togglePlay = () => {
  if (!audioRef.value) return;
  if (audioRef.value.paused) audioRef.value.play();
  else audioRef.value.pause();
};

const prevSong = () => {
  window.dispatchEvent(new Event("global-player-prev"));
};

const nextSong = () => {
  window.dispatchEvent(new Event("global-player-next"));
};

const seekProgress = (percent: number) => {
  if (seekAudio(audioRef.value, percent)) syncAudioProgress();
};

</script>

<style scoped>
.dashboard-shell { height: 100vh; height: 100dvh; display: flex; flex-direction: column; overflow: hidden; background: var(--app-shell-bg); }
.content-main { flex: 1; min-height: 0; padding: 0; overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; -webkit-overflow-scrolling: touch; }
.footer { height: auto; flex-shrink: 0; padding: 10px 28px; border-top: 1px solid var(--app-header-border); background: var(--app-surface-strong); color: var(--app-text-main); }
.mini-player { max-width: 1120px; margin: auto; display: flex; align-items: center; gap: 20px; }
.cover { width: 40px; height: 40px; flex-shrink: 0; border: 1px solid var(--app-header-border); border-radius: 9px; overflow: hidden; display: grid; place-items: center; background: var(--app-surface-soft); color: var(--app-accent); }
.cover img { width: 100%; height: 100%; object-fit: cover; } .info { flex: 1; min-width: 0; display: grid; gap: 6px; } .title { color: var(--app-text-main); font-size: calc(12px * var(--app-font-scale)); font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.playback-progress { display: flex; align-items: center; gap: 10px; } .playback-progress > span { font-size: 10px; font-variant-numeric: tabular-nums; color: var(--app-text-muted); } .playback-progress :deep(.audio-progress) { flex: 1; min-width: 0; }
.controls { display: flex; align-items: center; gap: 5px; } .controls button { display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--app-text-muted); font-size: 14px; cursor: pointer; } .controls button:hover { background: var(--app-surface-soft); color: var(--app-accent); } .controls .play-button { width: 36px; height: 36px; background: var(--app-accent-soft); color: var(--app-accent); font-size: 18px; } .controls button:focus-visible { outline: 2px solid var(--app-accent); outline-offset: 2px; }
.volume { display: flex; align-items: center; gap: 10px; width: 115px; color: var(--app-text-muted); } .volume :deep(.el-slider) { flex: 1; --el-slider-height: 3px; --el-slider-button-size: 9px; }
@media (max-width: 640px) { .footer { padding: 9px 14px calc(9px + env(safe-area-inset-bottom)); } .mini-player { gap: 12px; } .cover { width: 34px; height: 34px; border-radius: 7px; } .volume { display: none; } .controls { gap: 0; } .controls button { width: 28px; height: 32px; } .controls .play-button { width: 33px; height: 33px; } .playback-progress { gap: 6px; } .playback-progress > span:last-child { display: none; } }
</style>

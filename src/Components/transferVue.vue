<template>
  <div class="page">

    <!-- 普通文件上传 -->
    <el-card class="card" shadow="hover">
      <template #header>
        <div class="card-header">{{ $t("📁 文件上传") }}</div>
      </template>

      <div class="upload-box">
        <input type="file" ref="fileInput" class="file-input" />
        <el-button type="primary" @click="uploadFile">{{ $t("上传文件") }}</el-button>
      </div>

      <el-alert v-if="message" :title="message" type="success" show-icon class="msg" />

      <div class="history">
        <div class="history-title">{{ $t("已上传文件") }}</div>
        <div v-if="!files.length" class="history-empty">{{ $t("暂无文件") }}</div>
        <div v-else class="history-list">
          <div v-for="f in files" :key="f.name" class="history-item file-item">
            <div class="history-main">
              <div class="history-name">{{ f.name }}</div>
              <div class="history-meta">{{ f.sizeText }} · {{ f.timeText }}</div>
            </div>
            <div class="history-actions">
              <el-button type="primary" link @click="previewFile(f)">{{ $t("预览") }}</el-button>
              <el-button type="primary" link @click="openFile(f)">{{ $t("打开") }}</el-button>
              <el-button type="primary" link @click="downloadFile(f)">{{ $t("下载") }}</el-button>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 音乐上传 -->
    <el-card class="card music-card" shadow="hover">
      <template #header>
        <div class="card-header">{{ $t("🎵 上传音乐") }}</div>
      </template>

      <div class="music-form">
        <el-input v-model="musicForm.title" :placeholder="$t(&quot;歌曲名&quot;)" />
        <el-input v-model="musicForm.artist" :placeholder="$t(&quot;歌手&quot;)" />

        <div class="file-row">
          <label>{{ $t("封面：") }}</label>
          <input type="file" @change="handleCover" accept="image/*" />
        </div>

        <div class="file-row">
          <label>{{ $t("音乐文件：") }}</label>
          <input type="file" @change="handleAudio" accept=".mp3" />
        </div>

        <el-button type="success" size="large" @click="uploadMusic" class="music-btn"> {{ $t("🎧 上传音乐") }} </el-button>
      </div>

      <div class="history">
        <div class="history-title">{{ $t("已上传音乐") }}</div>
        <div v-if="!musics.length" class="history-empty">{{ $t("暂无音乐") }}</div>
        <div v-else class="history-list">
          <div v-for="m in musics" :key="m.id" class="history-item music-item">
            <div class="music-thumb" :style="{ backgroundImage: m.coverUrl ? `url(${m.coverUrl})` : '' }"></div>
            <div class="history-main">
              <div class="history-name">{{ m.title || m.name || $t("未命名") }}</div>
              <div class="history-meta">{{ [m.artist, m.album_title].filter(Boolean).join(' · ') }}</div>
            </div>
            <div class="history-actions">
              <el-button type="primary" link @click="previewMusic(m)">{{ $t("预览") }}</el-button>
              <el-button type="primary" link @click="openMusic(m)">{{ $t("打开") }}</el-button>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <el-dialog v-model="showPreview" :title="previewTitle" width="min(860px, 92vw)">
      <div class="preview-body">
        <img v-if="previewType === 'image'" :src="previewUrl" class="preview-image" />
        <div v-else-if="previewType === 'audio'" class="preview-audio-wrap">
          <img v-if="previewCoverUrl" :src="previewCoverUrl" class="preview-cover" />
          <audio :src="previewUrl" controls class="preview-audio" />
        </div>
        <pre v-else-if="previewType === 'text'" class="preview-text"><code>{{ previewTextContent }}</code></pre>
        <iframe v-else :key="previewUrl" :src="previewUrl" class="preview-iframe"></iframe>
      </div>
      <template #footer>
        <el-button @click="showPreview = false">{{ $t("关闭") }}</el-button>
        <el-button type="primary" @click="openPreviewInNewTab">{{ $t("新窗口打开") }}</el-button>
      </template>
    </el-dialog>

  </div>
</template>

<script setup>
import { t as uiText } from '@/i18n'

import { ref, computed, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { musicApi } from "@/api/musicApi";
import { useUserStore } from '@/stores/userStore'
import request from '@/utils/request'

const message = ref("");
const fileInput = ref(null); // 用 ref 代替 getElementById
const files = ref([])
const userStore = useUserStore()
const username = computed(() => userStore.getUsername())
const showPreview = ref(false)
const previewTitle = ref('')
const previewUrl = ref('')
const previewType = ref('iframe')
const previewCoverUrl = ref('')
const previewTextContent = ref('')
const musics = ref([])

const formatBytes = (bytes) => {
  const n = Number(bytes || 0)
  if (n < 1024) return `${n} B`
  const kb = n / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  const mb = kb / 1024
  if (mb < 1024) return `${mb.toFixed(1)} MB`
  const gb = mb / 1024
  return `${gb.toFixed(1)} GB`
}

const formatTime = (unixSeconds) => {
  if (!unixSeconds) return ''
  const d = new Date(unixSeconds * 1000)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const getFiles = async () => {
  try {
    const res = await request.get('/file/list/', { showLoading: false, silentError: true })
    const list = res?.data || []
    files.value = list.map(f => ({
      ...f,
      sizeText: formatBytes(f.size),
      timeText: formatTime(f.mtime),
    }))
  } catch (e) {
    files.value = []
  }
}

const openFile = (row) => {
  if (!row?.url) return
  window.open(row.url, '_blank')
}

const toApiUrl = (u) => {
  if (!u) return ''
  const s = String(u)
  if (s.startsWith('http://') || s.startsWith('https://')) return s
  if (s.startsWith('/api/')) return s
  if (s.startsWith('/')) return `/api${s}`
  return `/api/${s}`
}

// Extensions that should be displayed as plain text (synced with backend _TEXT_EXTENSIONS)
const TEXT_EXTENSIONS = new Set([
  'csv', 'tsv', 'txt', 'log', 'md', 'rst',
  'py', 'js', 'ts', 'jsx', 'tsx', 'vue', 'svelte',
  'html', 'htm', 'css', 'scss', 'less', 'sass',
  'json', 'xml', 'yaml', 'yml', 'toml', 'ini', 'cfg', 'conf',
  'sh', 'bash', 'zsh', 'fish', 'bat', 'ps1',
  'sql', 'graphql', 'gql',
  'java', 'c', 'cpp', 'cc', 'cxx', 'h', 'hpp', 'rs', 'go', 'rb', 'php',
  'swift', 'kt', 'scala', 'r', 'pl', 'lua', 'dart',
  'makefile', 'cmake', 'dockerfile',
  'env', 'gitignore', 'editorconfig',
])

const getPreviewType = (filename) => {
  const name = String(filename || '').toLowerCase()
  const ext = name.includes('.') ? name.split('.').pop() : ''
  const imageExt = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'ico'])
  const audioExt = new Set(['mp3', 'wav', 'ogg', 'flac', 'aac', 'wma'])
  if (imageExt.has(ext)) return 'image'
  if (audioExt.has(ext)) return 'audio'
  if (TEXT_EXTENSIONS.has(ext)) return 'text'
  return 'iframe'
}

const previewFile = async (row) => {
  if (!row?.url) return
  previewTitle.value = row.name || uiText("预览")
  previewUrl.value = row.url
  previewType.value = getPreviewType(row.name)
  previewCoverUrl.value = ''
  previewTextContent.value = ''

  if (previewType.value === 'text') {
    try {
      const resp = await fetch(row.url)
      if (resp.ok) {
        previewTextContent.value = await resp.text()
      } else {
        previewTextContent.value = uiText("无法加载文件内容")
      }
    } catch {
      previewTextContent.value = uiText("加载失败，请重试")
    }
  }

  showPreview.value = true
}

const downloadFile = (row) => {
  if (!row?.url) return
  // Build download URL: /api/file/open/<name> → /api/file/download/<name>
  const downloadUrl = row.url.replace('/open/', '/download/')
  const a = document.createElement('a')
  a.href = downloadUrl
  a.download = row.name || ''
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

const getMusics = async () => {
  try {
    const res = await request.get('/music/get_all', { showLoading: false, silentError: true })
    const list = res?.data || []
    musics.value = list.map(m => {
      const audioUrl = toApiUrl(m.url || m.audio || '')
      const coverUrl = toApiUrl(m.cover || '')
      return { ...m, audioUrl, coverUrl }
    }).reverse()
  } catch (e) {
    musics.value = []
  }
}

const previewMusic = (m) => {
  const url = m?.audioUrl
  if (!url) return
  previewTitle.value = m?.title || uiText("预览")
  previewUrl.value = url
  previewType.value = 'audio'
  previewCoverUrl.value = m?.coverUrl || ''
  showPreview.value = true
}

const openMusic = (m) => {
  const url = m?.audioUrl
  if (!url) return
  window.open(url, '_blank')
}

const openPreviewInNewTab = () => {
  if (!previewUrl.value) return
  window.open(previewUrl.value, '_blank')
}

const uploadFile = async () => {
  const file = fileInput.value.files[0]; // 直接获取文件

  if (!file) {
    message.value = uiText("请选择文件");
    return;
  }

  message.value = uiText("上传中...");
  const formData = new FormData();
  formData.append("file", file);

  try {
    const response = await request.post('/file/upload/', formData);
    message.value = response.message || uiText("上传成功！");
    ElMessage.success(response.message || uiText("上传成功！"));
    await getFiles()
  } catch (error) {
    const errorMessage = error.response?.data?.error || uiText("上传失败");
    console.error(errorMessage);
    message.value = errorMessage;
  }
};

const musicForm = ref({
  title: "",
  artist: "",
  cover: null,
  audio: null,
});

const handleCover = (e) => {
  musicForm.value.cover = e.target.files[0];
};

const handleAudio = (e) => {
  musicForm.value.audio = e.target.files[0];
};

const uploadMusic = async () => {
  const formData = new FormData();

  for (let key in musicForm.value) {
    const v = musicForm.value[key]
    if (v === null || v === undefined || v === '') continue
    formData.append(key, v);
  }

  try {
    const res = await musicApi.uploadMusic(formData);
    ElMessage.success(res.message);
    await getMusics()
  } catch (err) {
    ElMessage.error(uiText("上传失败"));
  }
};

onMounted(() => {
  getFiles()
  getMusics()
})
</script>

<style scoped>
.page {
  height: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px;
  box-sizing: border-box;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.card {
  border-radius: 14px;
  height: fit-content;
}

.card-header {
  font-size: 20px;
  font-weight: 600;
  color: #9ef7ff;
  text-shadow: 0 0 10px rgba(0, 245, 255, 0.35);
}

.upload-box {
  display: flex;
  gap: 12px;
  align-items: center;
}

.file-input {
  flex: 1;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid rgba(0, 255, 255, 0.24);
  background: rgba(8, 14, 32, 0.88);
  color: #d6fbff;
}

.msg {
  margin-top: 15px;
}

.history {
  margin-top: 14px;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid rgba(0, 255, 255, 0.18);
  background: rgba(9, 15, 34, 0.82);
}
.history-title {
  font-size: 14px;
  font-weight: 700;
  color: #9ef7ff;
  letter-spacing: 0.5px;
  margin-bottom: 10px;
}
.history-empty {
  color: rgba(214, 251, 255, 0.65);
  font-size: 13px;
  padding: 10px 0;
}
.history-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 340px;
  overflow: auto;
}
.history-item {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 10px;
  align-items: center;
  padding: 10px 10px;
  border-radius: 12px;
  border: 1px solid rgba(0, 255, 255, 0.14);
  background: rgba(8, 14, 32, 0.72);
}
.history-item.music-item {
  grid-template-columns: 44px 1fr auto;
}
.history-item:hover {
  border-color: rgba(0, 245, 255, 0.45);
  box-shadow: 0 0 16px rgba(0, 245, 255, 0.12);
}
.history-main {
  min-width: 0;
}
.history-name {
  color: #d6fbff;
  font-size: 14px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.history-meta {
  margin-top: 2px;
  color: rgba(136, 167, 191, 0.95);
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.history-actions {
  display: flex;
  gap: 6px;
}
.music-thumb {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: rgba(0, 245, 255, 0.10);
  border: 1px solid rgba(0, 255, 255, 0.18);
  background-position: center;
  background-size: cover;
}

.preview-body {
  width: 100%;
}
.preview-image {
  max-width: 100%;
  max-height: 70vh;
  display: block;
  margin: 0 auto;
  border-radius: 10px;
}
.preview-audio-wrap {
  display: grid;
  grid-template-columns: 120px 1fr;
  gap: 12px;
  align-items: center;
}
.preview-cover {
  width: 120px;
  height: 120px;
  border-radius: 14px;
  object-fit: cover;
  border: 1px solid rgba(0, 255, 255, 0.18);
}
.preview-audio {
  width: 100%;
}
.preview-text {
  width: 100%;
  max-height: 70vh;
  overflow: auto;
  margin: 0;
  padding: 16px;
  border-radius: 10px;
  background: #0a0f20;
  border: 1px solid rgba(0, 255, 255, 0.14);
  color: #d6fbff;
  font-family: 'Cascadia Code', 'Fira Code', 'JetBrains Mono', 'Consolas', monospace;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre;
  tab-size: 4;
}

.preview-text code {
  font-family: inherit;
  font-size: inherit;
}

.preview-iframe {
  width: 100%;
  height: 70vh;
  border: 0;
  border-radius: 10px;
  background: #0a0f20;
}

.music-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.file-row {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #9ec2da;
}

.music-btn {
  margin-top: 10px;
  width: 100%;
  border-radius: 10px;
  font-size: 16px;
}

@media (max-width: 768px) {
  .page {
    padding: 10px;
    grid-template-columns: 1fr;
  }
  .upload-box {
    flex-direction: column;
    align-items: stretch;
  }
}

</style>

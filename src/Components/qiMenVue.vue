<template>
  <div class="qimen-page">
    <div class="qimen-column qimen-left">
      <el-card class="qimen-panel qimen-form-panel" shadow="always">
        <div class="panel-head">
          <div class="title">{{ $t("奇门遁甲推盘") }}</div>
        </div>
        <el-form :model="form" label-width="90px" class="form-grid" @submit.prevent="calc">
          <el-form-item :label="$t(&quot;时间&quot;)">
            <el-date-picker v-model="form.datetime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" />
          </el-form-item>
          <el-form-item :label="$t(&quot;地点&quot;)">
            <el-input v-model="form.location" :placeholder="$t(&quot;请输入地点或经纬度&quot;)" />
          </el-form-item>
          <el-form-item :label="$t(&quot;主题&quot;)">
            <el-input v-model="form.topic" :placeholder="$t(&quot;例如：求财/姻缘/考试/出行&quot;)" />
          </el-form-item>
          <el-form-item :label="$t(&quot;阳历&quot;)">
            <el-switch v-model="form.solar" />
          </el-form-item>
          <el-form-item :label="$t(&quot;AI分析&quot;)">
            <el-switch v-model="form.analyze" />
          </el-form-item>
          <div class="form-actions">
            <el-button type="primary" native-type="submit" :loading="submitting">{{ $t("推盘") }}</el-button>
            <el-button native-type="button" @click="reset">{{ $t("重置") }}</el-button>
          </div>
        </el-form>
      </el-card>

      <el-card class="qimen-panel qimen-history-panel" shadow="always">
        <div class="panel-head history-header">
          <div>
            <span>{{ $t("历史推盘") }}</span>
          </div>
          <el-button size="small" link :loading="historyLoading" @click="loadHistory">{{ $t("刷新") }}</el-button>
        </div>
        <div class="history-list panel-body">
            <button
              v-for="item in historyRecords"
              :key="item.id"
              type="button"
              class="history-item"
              :class="{ active: currentCalcId === item.id }"
              @click="openHistory(item.id)"
            >
              <span class="history-main">{{ item.topic || $t("未填写主题") }}</span>
              <span class="history-sub">{{ item.datetime || formatHistoryTime(item.created_time) }}</span>
              <span class="history-sub">{{ item.location || $t("未填写地点") }} · {{ historyStatusText(item.analysis_status) }}</span>
            </button>
            <div v-if="!historyLoading && historyRecords.length === 0" class="history-empty">{{ $t("暂无历史推盘") }}</div>
        </div>
      </el-card>
    </div>

    <div class="qimen-column qimen-right">
      <el-card class="qimen-panel qimen-result" shadow="always">
        <div class="panel-body result-body">
        <div class="result-header">
          <div class="legend">
            <span class="lg gate">{{ $t("八门") }}</span>
            <span class="lg star">{{ $t("九星") }}</span>
            <span class="lg god">{{ $t("八神") }}</span>
          </div>
        </div>
        <div class="palace-grid">
          <div v-for="(p, idx) in palaces" :key="idx" class="palace">
            <div class="p-head">
              <div class="p-name">{{ p.name }}</div>
              <div class="p-pos">{{ p.position }}</div>
            </div>
            <div class="p-body">
              <div class="row">
                <span class="tag gate">{{ p.gate }}</span>
                <span class="tag star">{{ p.star }}</span>
                <span class="tag god">{{ p.god }}</span>
              </div>
              <div class="row tips">{{ p.tip }}</div>
            </div>
          </div>
        </div>
        </div>
      </el-card>

      <el-card class="qimen-panel qimen-analysis" shadow="always" v-if="analysis || analyzing || analysisStatus === 'failed'">
        <div class="panel-body analysis-body">
        <div class="a-title" :data-status="analyzing ? $t(&quot;分析中…&quot;) : ''">{{ $t("分析结果") }}</div>
        <div class="a-meta">
          <span class="provider">{{ analysis?.provider || $t("未知来源") }}</span>
          <span class="model">{{ analysis?.model || '' }}</span>
        </div>
        <div class="a-text">
          <div class="md" v-html="analysisHtml"></div>
        </div>
        </div>
      </el-card>
    </div>
  </div>
  </template>

<script setup>
import { t as uiText } from '@/i18n'

import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import { qiMenApi } from '@/api/qiMenApi'

const form = reactive({
  datetime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  location: '',
  topic: '',
  solar: true,
  analyze: true
})

const palaces = ref([
  { name: '坎一', position: uiText("北"), gate: '-', star: '-', god: '-', tip: '-' },
  { name: '坤二', position: uiText("西南"), gate: '-', star: '-', god: '-', tip: '-' },
  { name: '震三', position: uiText("东"), gate: '-', star: '-', god: '-', tip: '-' },
  { name: '巽四', position: uiText("东南"), gate: '-', star: '-', god: '-', tip: '-' },
  { name: '中五', position: uiText("中"), gate: '-', star: '-', god: '-', tip: '-' },
  { name: '乾六', position: uiText("西北"), gate: '-', star: '-', god: '-', tip: '-' },
  { name: '兑七', position: uiText("西"), gate: '-', star: '-', god: '-', tip: '-' },
  { name: '艮八', position: uiText("东北"), gate: '-', star: '-', god: '-', tip: '-' },
  { name: '离九', position: uiText("南"), gate: '-', star: '-', god: '-', tip: '-' }
])

const displayDatetime = ref(form.datetime)
const analysis = ref(null)
const analyzing = ref(false)
const submitting = ref(false)
const currentCalcId = ref(null)
const analysisStatus = ref('none')
const pollTimer = ref(null)
const historyRecords = ref([])
const historyLoading = ref(false)
const pendingStorageKey = 'qimen_pending_calc_id'
const analysisStatusText = computed(() => {
  const map = {
    none: '',
    pending: uiText("等待中"),
    running: uiText("分析中"),
    success: uiText("已完成"),
    failed: uiText("失败")
  }
  return map[analysisStatus.value] || ''
})
const historyStatusText = (status) => {
  const map = {
    none: uiText("未分析"),
    pending: uiText("等待中"),
    running: uiText("分析中"),
    success: uiText("已完成"),
    failed: uiText("失败")
  }
  return map[status] || uiText("未知")
}
const formatHistoryTime = (value) => value ? dayjs(value).format('YYYY-MM-DD HH:mm') : uiText("未知时间")
const escapeHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const renderMarkdown = (src) => {
  let text = String(src || '')
  text = text.replace(/```(\w+)?\n([\s\S]*?)```/g, (_, lang, code) => `<pre><code class="language-${lang || ''}">${escapeHtml(code)}</code></pre>`)
  const lines = text.split(/\r?\n/)
  let html = ''
  let ul = false
  let ol = false
  let bq = false
  let inTable = false
  let tableRows = []
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i]
    if (/^\s*(?:---|\*\*\*|___)\s*$/.test(line)) {
      if (ul) { html += '</ul>'; ul = false }
      if (ol) { html += '</ol>'; ol = false }
      if (bq) { html += '</blockquote>'; bq = false }
      html += '<hr/>'
      continue
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      if (!ol) { if (ul) { html += '</ul>'; ul = false } html += '<ol>'; ol = true }
      html += `<li>${line.replace(/^\s*\d+\.\s+/, '')}</li>`
      continue
    } else if (ol) {
      html += '</ol>'
      ol = false
    }
    if (/^\s*[-*]\s+/.test(line)) {
      if (!ul) { html += '<ul>' ; ul = true }
      const taskMatch = line.match(/^\s*-\s+\[( |x|X)\]\s+(.*)$/)
      if (taskMatch) {
        const checked = /x/i.test(taskMatch[1])
        html += `<li><input type="checkbox" disabled ${checked ? 'checked' : ''}/> ${taskMatch[2]}</li>`
      } else {
        html += `<li>${line.replace(/^\s*[-*]\s+/, '')}</li>`
      }
      continue
    } else if (ul) {
      html += '</ul>'
      ul = false
    }
    const bqMatch = line.match(/^\s*>\s?(.*)$/)
    if (bqMatch) {
      if (!bq) { html += '<blockquote>'; bq = true }
      html += `<p>${bqMatch[1]}</p>`
      continue
    } else if (bq) {
      html += '</blockquote>'
      bq = false
    }
    if (/^\s*#{1}\s+/.test(line)) html += `<h1>${line.replace(/^\s*#\s+/, '')}</h1>`
    else if (/^\s*#{2}\s+/.test(line)) html += `<h2>${line.replace(/^\s*##\s+/, '')}</h2>`
    else if (/^\s*#{3}\s+/.test(line)) html += `<h3>${line.replace(/^\s*###\s+/, '')}</h3>`
    else if (/^\s*#{4}\s+/.test(line)) html += `<h4>${line.replace(/^\s*####\s+/, '')}</h4>`
    else if (/^\s*#{5}\s+/.test(line)) html += `<h5>${line.replace(/^\s*#####\s+/, '')}</h5>`
    else if (/^\s*#{6}\s+/.test(line)) html += `<h6>${line.replace(/^\s*######\s+/, '')}</h6>`
    else if (/\|/.test(line)) {
      const parts = line.split('|').map(s => s.trim())
      if (!inTable) { inTable = true; tableRows = []; }
      tableRows.push(parts)
      const next = lines[i+1] || ''
      if (!/\|/.test(next)) {
        let tHtml = '<table><tbody>'
        for (let r = 0; r < tableRows.length; r++) {
          tHtml += '<tr>' + tableRows[r].map(cell => `<td>${cell}</td>`).join('') + '</tr>'
        }
        tHtml += '</tbody></table>'
        html += tHtml
        inTable = false
        tableRows = []
      }
    } else if (line.trim() === '') {
      html += '<br/>'
    } else {
      let l = line
      l = l.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
      l = l.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>')
      l = l.replace(/`([^`]+?)`/g, '<code>$1</code>')
      l = l.replace(/\*([^*]+?)\*/g, '<em>$1</em>')
      html += `<p>${l}</p>`
    }
  }
  if (ul) html += '</ul>'
  if (ol) html += '</ol>'
  if (bq) html += '</blockquote>'
  return html
}
const analysisHtml = computed(() => renderMarkdown(analysis.value?.text))

const gates = ['休','生','伤','杜','景','死','惊','开']
const stars = ['天蓬','天任','天冲','天辅','天英','天芮','天柱','天心','天禽']
const gods = ['值符','值使','螣蛇','朱雀','六合','白虎','玄武','九地','九天']

const genIndex = (seed, mod) => {
  let x = Math.abs(seed % mod)
  return x
}

const localCalc = () => {
  const t = dayjs(displayDatetime.value)
  const base = t.year() * 10000 + (t.month()+1) * 100 + t.date() + t.hour()*3 + t.minute()
  const locHash = String(form.location || '').split('').reduce((s, c) => s + c.charCodeAt(0), 0)
  for (let i = 0; i < palaces.value.length; i++) {
    const mix = base + i * 7 + locHash
    const g = gates[genIndex(mix, gates.length)]
    const s = stars[genIndex(mix * 3, stars.length)]
    const d = gods[genIndex(mix * 5, gods.length)]
    const tip = `${form.topic ? form.topic + '：' : ''}${g}、${s}、${d}`
    palaces.value[i] = { ...palaces.value[i], gate: g, star: s, god: d, tip }
  }
}

const clearAnalysisPolling = () => {
  if (pollTimer.value) {
    clearInterval(pollTimer.value)
    pollTimer.value = null
  }
}

const rememberPending = (id) => {
  if (!id) return
  localStorage.setItem(pendingStorageKey, String(id))
}

const forgetPending = (id) => {
  const saved = localStorage.getItem(pendingStorageKey)
  if (!id || saved === String(id)) {
    localStorage.removeItem(pendingStorageKey)
  }
}

const applyServerData = (data) => {
  if (!data) return false
  displayDatetime.value = data?.meta?.parsed_datetime || data?.input?.datetime || displayDatetime.value
  currentCalcId.value = data?.id || currentCalcId.value
  analysisStatus.value = data?.analysis_status || 'none'

  const chart = data?.chart
  const list = Array.isArray(chart) ? chart : (Array.isArray(chart?.palaces) ? chart.palaces : null)
  if (!Array.isArray(list) || list.length < palaces.value.length) {
    return false
  }

  palaces.value = palaces.value.map((p, i) => ({
    ...p,
    gate: list[i]?.gate ?? p.gate,
    star: list[i]?.star ?? p.star,
    god: list[i]?.god ?? p.god,
    tip: list[i]?.tip ?? p.tip
  }))

  if (data?.analysis) {
    analysis.value = data.analysis
  } else if (['pending', 'running'].includes(analysisStatus.value)) {
    analysis.value = {
      text: uiText("AI分析正在后台运行，可以先使用页面其他功能。分析完成后回到本页会自动显示结果。"),
      provider: 'deepseek',
      model: ''
    }
  } else if (analysisStatus.value === 'failed') {
    analysis.value = {
      text: uiText("分析失败：{0}", [data?.analysis_error || uiText("未知错误")]),
      provider: 'deepseek',
      model: ''
    }
  } else {
    analysis.value = null
  }

  analyzing.value = ['pending', 'running'].includes(analysisStatus.value)
  return true
}

const pollAnalysisResult = async (id, notifyDone = true) => {
  if (!id) return
  try {
    const res = await qiMenApi.result(id)
    if (res?.code !== 200) return
    const ok = applyServerData(res.data)
    if (!ok) return

    if (["success", 'failed', 'none'].includes(analysisStatus.value)) {
      clearAnalysisPolling()
      forgetPending(id)
      analyzing.value = false
      if (notifyDone && analysisStatus.value === 'success') {
        ElMessage.success(uiText("AI分析完成"))
      }
      if (notifyDone && analysisStatus.value === 'failed') {
        ElMessage.warning(uiText("AI分析失败，已保存失败状态"))
      }
    }
  } catch (e) {
    // 轮询失败不打断页面操作，下一轮继续尝试。
  }
}

const startAnalysisPolling = (id) => {
  if (!id) return
  clearAnalysisPolling()
  rememberPending(id)
  pollTimer.value = setInterval(() => pollAnalysisResult(id), 5000)
}

const loadHistory = async () => {
  historyLoading.value = true
  try {
    const res = await qiMenApi.history()
    if (res?.code === 200) {
      historyRecords.value = Array.isArray(res?.data?.records) ? res.data.records : []
    }
  } catch (e) {
    // 历史记录加载失败不影响推盘主流程。
  } finally {
    historyLoading.value = false
  }
}

const openHistory = async (id) => {
  if (!id) return
  clearAnalysisPolling()
  try {
    const res = await qiMenApi.result(id)
    if (res?.code !== 200 || !applyServerData(res.data)) {
      ElMessage.warning(uiText("历史记录加载失败"))
      return
    }
    const input = res.data?.input || {}
    form.datetime = input.datetime || form.datetime
    form.location = input.location || ''
    form.topic = input.topic || ''
    form.solar = input.solar !== false
    form.analyze = analysisStatus.value !== 'none'
    if (['pending', 'running'].includes(analysisStatus.value)) {
      startAnalysisPolling(id)
    } else {
      forgetPending(id)
    }
  } catch (e) {
    ElMessage.warning(uiText("历史记录加载失败"))
  }
}

const calc = async () => {
  submitting.value = true
  clearAnalysisPolling()
  try {
    displayDatetime.value = form.datetime || dayjs().format('YYYY-MM-DD HH:mm:ss')
    const payload = { datetime: displayDatetime.value, location: form.location, topic: form.topic, solar: form.solar, analyze: form.analyze }
    analyzing.value = !!form.analyze
    analysisStatus.value = form.analyze ? 'pending' : 'none'
    analysis.value = form.analyze ? {
      text: uiText("AI分析任务正在创建，页面不会被长时间占用。"),
      provider: 'deepseek',
      model: ''
    } : null
    const res = await qiMenApi.calc(payload)
    if (res?.code === 200) {
      const data = res?.data || {}
      if (applyServerData(data)) {
        if (['pending', 'running'].includes(analysisStatus.value) && currentCalcId.value) {
          startAnalysisPolling(currentCalcId.value)
          ElMessage.success(uiText("推盘成功，AI分析已在后台运行"))
        } else {
          clearAnalysisPolling()
          ElMessage.success(uiText("推盘成功"))
        }
        loadHistory()
        return
      }
      ElMessage.warning(uiText("返回格式不符，使用本地推盘"))
      localCalc()
      analysis.value = null
      analyzing.value = false
      currentCalcId.value = null
      analysisStatus.value = 'none'
      return
    }
    ElMessage.warning(res?.message || uiText("后端无结果，使用本地推盘"))
    localCalc()
    analysis.value = null
    analyzing.value = false
    currentCalcId.value = null
    analysisStatus.value = 'none'
  } catch (e) {
    const code = e?.response?.data?.code
    const id = e?.response?.data?.data?.id
    if (code === 502 && id) {
      analysis.value = { text: uiText("分析任务已创建（ID: {0}），当前排盘已保存。分析完成后请稍后重试或查看历史记录。", [id]), provider: 'deepseek', model: '' }
      ElMessage.warning(uiText("AI分析耗时较长，任务已创建"))
    } else {
      localCalc()
      ElMessage.warning(uiText("后端不可用，使用本地推盘"))
      analysis.value = null
      currentCalcId.value = null
      analysisStatus.value = 'none'
    }
    analyzing.value = false
  } finally {
    submitting.value = false
  }
}

const reset = () => {
  form.datetime = dayjs().format('YYYY-MM-DD HH:mm:ss')
  form.location = ''
  form.topic = ''
  form.solar = true
  form.analyze = false
  submitting.value = false
  clearAnalysisPolling()
  forgetPending(currentCalcId.value)
  currentCalcId.value = null
  analysisStatus.value = 'none'
  palaces.value = palaces.value.map(p => ({ ...p, gate: '-', star: '-', god: '-', tip: '-' }))
  analysis.value = null
  analyzing.value = false
}

onMounted(async () => {
  loadHistory()
  const pendingId = localStorage.getItem(pendingStorageKey)
  if (!pendingId) return
  currentCalcId.value = pendingId
  analysisStatus.value = 'pending'
  analyzing.value = true
  analysis.value = {
    text: uiText("正在恢复上次未完成的AI分析任务，完成后会自动显示结果。"),
    provider: 'deepseek',
    model: ''
  }
  await pollAnalysisResult(pendingId, false)
  if (['pending', 'running'].includes(analysisStatus.value)) {
    startAnalysisPolling(pendingId)
  }
})

onBeforeUnmount(() => {
  clearAnalysisPolling()
})
</script>

<style scoped>
.qimen-page {
  display: grid;
  grid-template-columns: minmax(320px, 360px) minmax(0, 1fr);
  gap: 12px;
  padding: 14px;
  height: 100%;
  box-sizing: border-box;
  overflow: auto;
}
.qimen-column {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.qimen-left {
  align-self: start;
}
.qimen-right {
  min-height: 0;
}
.qimen-panel {
  position: relative;
  min-width: 0;
  min-height: 260px;
  overflow: hidden;
  box-sizing: border-box;
}
.qimen-panel :deep(.el-card__body) {
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
  box-sizing: border-box;
}
.qimen-panel::after {
  content: '';
  position: absolute;
  right: 10px;
  bottom: 10px;
  width: 12px;
  height: 12px;
  background:
    linear-gradient(135deg, transparent 0 42%, rgba(0, 245, 255, 0.18) 42% 58%, transparent 58% 100%);
  pointer-events: none;
}
.qimen-form-panel {
  min-height: 0;
  overflow: visible;
}
.qimen-history-panel {
  height: 300px;
  resize: vertical;
  overflow: auto;
}
.qimen-result {
  height: 540px;
  resize: vertical;
  overflow: auto;
}
.qimen-analysis {
  height: 392px;
  resize: vertical;
  overflow: auto;
}
.panel-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 10px;
}
.panel-body {
  flex: 1;
  min-height: 0;
}
.title {
  font-weight: 700;
  font-size: 20px;
  color: #a6f9ff;
  text-shadow: 0 0 10px rgba(0, 245, 255, 0.4);
}
.form-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
}
.form-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
.history-header {
  color: #b8f8ff;
  font-weight: 700;
}
.history-list {
  overflow: auto;
}
.history-item {
  width: 100%;
  border: 1px solid rgba(0, 255, 255, 0.16);
  border-radius: 8px;
  background: rgba(9, 15, 34, 0.62);
  color: #dffcff;
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: left;
  padding: 8px 10px;
  margin-bottom: 8px;
  cursor: pointer;
}
.history-item:last-child {
  margin-bottom: 0;
}
.history-item:hover,
.history-item.active {
  border-color: rgba(0, 245, 255, 0.45);
  background: rgba(0, 245, 255, 0.1);
}
.history-main {
  font-size: 14px;
  font-weight: 700;
}
.history-sub,
.history-empty {
  color: #9dc5de;
  font-size: 12px;
}
.history-empty {
  padding: 10px 0;
  text-align: center;
}
.qimen-result {
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.result-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow: auto;
}
.qimen-analysis {
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.analysis-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: auto;
}
.a-title {
  font-weight: 700;
  font-size: 22px;
  color: #a6f9ff;
  text-shadow: 0 0 10px rgba(0, 245, 255, 0.35);
}
.a-meta {
  font-size: 12px;
  color: #9dc5de;
  display: flex;
  gap: 8px;
}
.a-title::after {
  content: attr(data-status);
  margin-left: 8px;
  font-size: 12px;
  color: #f5a6eb;
}
.a-text {
  flex: 1;
  min-height: 0;
  overflow: auto;
  border: 1px solid rgba(0, 255, 255, 0.18);
  border-radius: 10px;
  background: rgba(10, 16, 35, 0.7);
  padding: 10px;
}
.a-text .md {
  word-break: break-word;
  font-size: 17px;
  line-height: 1.75;
  color: #e2fbff;
}
.a-text .md h1, .a-text .md h2, .a-text .md h3 {
  margin: 8px 0;
  color: #9ef7ff;
}
.a-text .md pre {
  background: rgba(6, 12, 28, 0.9);
  border: 1px solid rgba(0, 255, 255, 0.22);
  color: #bff9ff;
  border-radius: 8px;
  padding: 10px;
  overflow: auto;
}
.a-text .md code {
  background: rgba(0, 245, 255, 0.12);
  color: #95f4ff;
  border-radius: 4px;
  padding: 0 4px;
}
.a-text .md blockquote {
  margin: 8px 0;
  padding: 8px 12px;
  background: rgba(255, 0, 204, 0.08);
  border-left: 4px solid rgba(255, 0, 204, 0.45);
  color: #ffd2f5;
}
.a-text .md table {
  width: 100%;
  border-collapse: collapse;
  margin: 8px 0;
}
.a-text .md td, .a-text .md th {
  border: 1px solid rgba(0, 255, 255, 0.24);
  padding: 6px 8px;
  text-align: left;
}
.a-text .md hr {
  border: none;
  border-top: 1px solid rgba(0, 255, 255, 0.22);
  margin: 10px 0;
}
.result-header {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}
.legend .lg {
  display: inline-block;
  margin-left: 8px;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 12px;
  border: 1px solid transparent;
}
.legend .gate { background: rgba(0, 245, 255, 0.12); color: #8cf5ff; border-color: rgba(0, 245, 255, 0.35); }
.legend .star { background: rgba(62, 224, 151, 0.12); color: #8ef8cb; border-color: rgba(62, 224, 151, 0.35); }
.legend .god { background: rgba(255, 0, 204, 0.12); color: #ff9de9; border-color: rgba(255, 0, 204, 0.35); }
.palace-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
  gap: 8px;
  flex: 1;
  min-height: 0;
}
.palace {
  border: 1px solid rgba(0, 255, 255, 0.2);
  background: rgba(9, 15, 34, 0.82);
  border-radius: 10px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-shadow: 0 0 10px rgba(0, 245, 255, 0.08);
}
.p-head {
  display: flex;
  justify-content: space-between;
  font-weight: 600;
  color: #b7f8ff;
}
.row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.tag {
  border-radius: 6px;
  padding: 3px 8px;
  font-size: 12px;
  border: 1px solid transparent;
}
.tag.gate { background: rgba(0, 245, 255, 0.12); color: #8cf5ff; border-color: rgba(0, 245, 255, 0.35); }
.tag.star { background: rgba(62, 224, 151, 0.12); color: #8ef8cb; border-color: rgba(62, 224, 151, 0.35); }
.tag.god { background: rgba(255, 0, 204, 0.12); color: #ff9de9; border-color: rgba(255, 0, 204, 0.35); }
.tips {
  color: #9dc5de;
  font-size: 13px;
}

@media (max-width: 1100px) {
  .qimen-page {
    grid-template-columns: 1fr;
  }
  .qimen-panel {
    resize: vertical;
  }
  .palace-grid {
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: auto;
  }
}

@media (max-width: 720px) {
  .palace-grid {
    grid-template-columns: 1fr;
  }
}
</style>

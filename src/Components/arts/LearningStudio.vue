<template>
  <div class="art-studio">
    <header class="studio-hero">
      <div><div class="eyebrow">{{ $t("Entertainment /") }} {{ course.english }}</div><h1>{{ course.title }}</h1><p>{{ course.intro }}</p></div>
      <router-link class="switch-link" :to="'/calligraphy'">{{ isCalligraphy ? $t("返回书法选择题 →") : $t("去学书法 →") }}</router-link>
    </header>
    <p class="save-hint" role="status">{{ $t(saveStatus) }} {{ $t("· 当前浏览器按账号保存，不跨设备同步") }}</p>
    <div class="studio-layout">
      <aside class="lesson-panel panel">
        <div class="section-label">{{ $t("学习路径") }} <span>{{ notebook.completed.length }} / {{ course.lessons.length }}</span></div>
        <progress :value="notebook.completed.length" :max="course.lessons.length" :aria-label="$t(&quot;课程完成进度&quot;)" />
        <nav :aria-label="$t(&quot;选择课程&quot;)">
          <button v-for="(item, index) in course.lessons" :key="item.id" class="lesson-button" :class="{ selected: lesson.id === item.id }" :aria-current="lesson.id === item.id ? 'step' : undefined" @click="notebook.lesson = item.id">
            <span class="lesson-number">{{ notebook.completed.includes(item.id) ? '✓' : String(index + 1).padStart(2, '0') }}</span>
            <span>{{ item.title }}<small>{{ $t("约") }} {{ item.minutes }} {{ $t("分钟") }}</small></span>
          </button>
        </nav>
        <div class="resources"><h3>{{ $t("继续观察") }}</h3><a v-for="resource in course.resources" :key="resource.url" :href="resource.url" target="_blank" rel="noopener noreferrer">{{ resource.title }} ↗<small>{{ resource.detail }}</small></a></div>
      </aside>
      <main class="studio-main">
        <article class="lesson-detail panel">
          <div class="eyebrow">{{ $t("LESSON") }} {{ String(course.lessons.indexOf(lesson) + 1).padStart(2, '0') }}</div>
          <h2>{{ lesson.title }}</h2><p>{{ lesson.text }}</p>
          <ol><li v-for="step in lesson.steps" :key="step">{{ step }}</li></ol>
          <p class="lesson-task">{{ lesson.task }}</p>
          <div class="lesson-actions"><button class="studio-button primary" @click="toggleCompleted">{{ notebook.completed.includes(lesson.id) ? $t("撤销完成标记") : $t("标记本课已完成") }}</button><button v-if="isCalligraphy" class="studio-button" @click="notebook.character = lesson.char">{{ $t("练习本课参考字「") }}{{ lesson.char }}」</button></div>
        </article>
        <section class="panel workbench">
          <div class="workbench-heading"><h2>{{ isCalligraphy ? $t("落笔练习") : $t("印稿实验台") }}</h2><span>{{ isCalligraphy ? $t("{0} 笔", [notebook.strokes.length]) : (notebook.seal.mirror ? $t("镜像印面") : $t("正向印蜕")) }}</span></div>
          <div class="workbench-layout">
            <div class="paper-column">
              <PracticeCanvas v-if="isCalligraphy" :key="storageKey" v-model="notebook.strokes" :grid="notebook.grid" :character="notebook.character" :guide="notebook.guide" :width="notebook.width" @error="notice = $event" />
              <template v-else><canvas ref="sealCanvas" class="seal-paper" width="1200" height="1200" :aria-label="$t(&quot;印稿预览&quot;)" /><button class="studio-button primary export-seal" :disabled="!sealCharacters(notebook.seal.text).length" @click="exportSeal">{{ $t("导出") }}{{ notebook.seal.mirror ? $t("镜像印面") : $t("印蜕") }} PNG</button></template>
            </div>
            <div class="studio-controls" v-if="isCalligraphy">
              <label>{{ $t("参考字") }}<input :value="notebook.character" maxlength="2" :aria-label="$t(&quot;参考字&quot;)" @input="notebook.character = Array.from($event.target.value)[0] || ''" /></label>
              <label>{{ $t("练习格") }}<select v-model="notebook.grid"><option value="rice">{{ $t("米字格") }}</option><option value="field">{{ $t("田字格") }}</option><option value="nine">{{ $t("九宫格") }}</option><option value="none">{{ $t("空白") }}</option></select></label>
              <label>{{ $t("笔画粗细") }} <span>{{ notebook.width }}</span><input v-model.number="notebook.width" type="range" min="1" max="30" /></label>
              <label class="check-label"><input v-model="notebook.guide" type="checkbox" /> {{ $t("显示参考字") }}</label>
              <p class="control-note">{{ $t("点击或触摸纸面开始书写。参考字使用设备上的楷体或衬线字体，不是名家碑帖；毛笔提按仍需实物练习。保留最近 300 笔。") }}</p>
            </div>
            <div class="studio-controls" v-else>
              <label>{{ $t("印文（一至四字）") }}<input v-model="notebook.seal.text" maxlength="8" :placeholder="$t(&quot;例如：宁静致远&quot;)" @input="notebook.seal.text = sealCharacters(notebook.seal.text).join('')" /></label>
              <label>{{ $t("朱白文") }}<select v-model="notebook.seal.kind"><option value="red">{{ $t("朱文 · 红字") }}</option><option value="white">{{ $t("白文 · 白字") }}</option></select></label>
              <label>{{ $t("印面形状") }}<select v-model="notebook.seal.shape"><option value="square">{{ $t("方形") }}</option><option value="circle">{{ $t("圆形") }}</option></select></label>
              <label>{{ $t("文字布局") }}<select v-model="notebook.seal.layout"><option value="vertical">{{ $t("竖排 · 从右到左") }}</option><option value="horizontal">{{ $t("横排 · 从左到右") }}</option></select></label>
              <label>{{ $t("字号") }} <span>{{ notebook.seal.fontSize }}</span><input v-model.number="notebook.seal.fontSize" type="range" min="70" max="240" /></label>
              <label>{{ $t("边框粗细") }} <span>{{ notebook.seal.border }}</span><input v-model.number="notebook.seal.border" type="range" min="0" max="24" /></label>
              <label class="check-label"><input v-model="notebook.seal.mirror" type="checkbox" /> {{ $t("镜像印面") }}</label>
              <p class="control-note">{{ $t("这里用系统字体练习章法，不是篆书字形转换器。印稿正式刻制前请查字、校对。圆形边缘会裁掉超出印面的笔画。") }}</p>
            </div>
          </div>
          <p v-if="notice" class="notice" role="alert">{{ $t(notice) }}</p>
        </section>
        <section class="panel notebook"><h2>{{ $t("练习复盘") }}</h2><label for="arts-notes">{{ $t("今天观察到了什么，下次想调整哪里？") }}</label><textarea id="arts-notes" v-model="notebook.notes" maxlength="4000" rows="4" :placeholder="$t(&quot;例如：横画末端容易上扬，下次放慢收笔。&quot;)" /><small>{{ notebook.notes.length }} / 4000</small></section>
      </main>
    </div>
  </div>
</template>

<script setup>
import { t as uiText } from '@/i18n'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useUserStore } from '@/stores/userStore'
import { cleanNotebook, downloadCanvas, drawSeal, sealCharacters } from '@/utils/artsStudio'
import { courses } from './lessons'
import PracticeCanvas from './PracticeCanvas.vue'
const props = defineProps({ mode: { type: String, default: 'calligraphy' } })
const user = useUserStore()
const course = computed(() => courses[props.mode] || courses.calligraphy)
const isCalligraphy = computed(() => props.mode !== 'sealCarving')
const storageKey = computed(() => `arts-studio:v1:${encodeURIComponent(user.getUsername() || 'guest')}:${props.mode}`)
const saveStatus = ref(uiText("练习自动保存在本机"))
const notice = ref('')
const sealCanvas = ref(null)
let saveTimer = null
function load(key) {
  try { return cleanNotebook(JSON.parse(localStorage.getItem(key) || 'null'), course.value.lessons.map(l => l.id)) }
  catch { saveStatus.value = uiText("旧练习无法读取，已打开新的练习本"); return cleanNotebook(null, course.value.lessons.map(l => l.id)) }
}
const notebook = ref(load(storageKey.value))
const lesson = computed(() => course.value.lessons.find(l => l.id === notebook.value.lesson) || course.value.lessons[0])
function persist(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); saveStatus.value = uiText("已保存到当前浏览器") }
  catch { saveStatus.value = uiText("保存失败：浏览器存储不可用或空间不足，请先导出练习"); }
}
function renderSeal() { if (sealCanvas.value) drawSeal(sealCanvas.value, notebook.value.seal) }
watch(storageKey, (key, previous) => { clearTimeout(saveTimer); persist(previous, notebook.value); notebook.value = load(key); notice.value = '' }, { flush: 'sync' })
watch(notebook, () => {
  clearTimeout(saveTimer)
  const key = storageKey.value
  saveTimer = setTimeout(() => persist(key, notebook.value), 350)
  nextTick(renderSeal)
}, { deep: true })
watch(() => props.mode, () => nextTick(renderSeal))
function toggleCompleted() {
  const id = lesson.value.id
  notebook.value.completed = notebook.value.completed.includes(id) ? notebook.value.completed.filter(item => item !== id) : [...notebook.value.completed, id]
}
async function exportSeal() {
  notice.value = ''; renderSeal()
  try { await downloadCanvas(sealCanvas.value, uiText("篆刻-{0}.png", [notebook.value.seal.mirror ? uiText("镜像印面") : uiText("印蜕")])) }
  catch (error) { notice.value = error.message }
}
function flush() { clearTimeout(saveTimer); persist(storageKey.value, notebook.value) }
onMounted(() => { renderSeal(); window.addEventListener('pagehide', flush) })
onBeforeUnmount(() => { flush(); window.removeEventListener('pagehide', flush) })
</script>

<style scoped>
.art-studio { padding: var(--app-page-padding, 24px); height: 100%; box-sizing: border-box; overflow: auto; color: var(--app-text-main); }
.studio-hero { display: flex; justify-content: space-between; align-items: center; gap: 20px; padding: 8px 0 12px; }
.eyebrow { font-size: 11px; letter-spacing: .13em; color: var(--app-accent); }
h1 { font-size: clamp(26px, 3vw, 36px); font-family: KaiTi, STKaiti, serif; font-weight: 500; letter-spacing: .12em; margin: 12px 0; }
h2 { font-size: 19px; margin: 12px 0; color: var(--app-text-strong); } h3 { font-size: 14px; }
p, li { font-size: 14px; line-height: 1.85; } p { margin: 10px 0; }
.studio-hero p, .save-hint, .control-note, small { color: var(--app-text-muted); }
.save-hint { font-size: 12px; margin: 0 0 18px; }
.switch-link { color: var(--app-accent); white-space: nowrap; font-size: 14px; text-decoration: none; }
.studio-layout { display: grid; grid-template-columns: 245px minmax(0, 1fr); gap: 20px; align-items: start; }
.panel { background: var(--app-surface); border: 1px solid var(--app-header-border); border-radius: var(--app-radius-md, 16px); padding: 22px; min-width: 0; }
.lesson-panel { padding: 18px 12px; position: sticky; top: 0; }
.section-label { display: flex; justify-content: space-between; font-size: 14px; padding: 0 10px; }
progress { appearance: none; display: block; width: calc(100% - 20px); height: 5px; margin: 15px 10px 20px; accent-color: var(--app-accent); }
progress::-webkit-progress-bar { background: var(--app-surface-soft); border-radius: 9px; } progress::-webkit-progress-value { background: var(--app-accent); border-radius: 9px; }
.lesson-button { display: flex; gap: 12px; align-items: center; width: 100%; text-align: left; background: none; border: 1px solid transparent; border-radius: 10px; padding: 13px 10px; color: var(--app-text-main); cursor: pointer; font: inherit; font-size: 14px; }
.lesson-button.selected { background: var(--app-accent-soft); border-color: var(--app-header-border); }
.lesson-number { color: var(--app-accent); width: 23px; flex-shrink: 0; font-size: 12px; }
small { display: block; font-size: 11px; margin-top: 6px; }
.resources { border-top: 1px solid var(--app-header-border); margin: 18px 10px 0; padding-top: 8px; }
.resources a { display: block; color: var(--app-accent); text-decoration: none; margin: 15px 0; font-size: 12px; line-height: 1.6; }
.studio-main { display: grid; gap: 20px; min-width: 0; } ol { padding-left: 22px; }
.lesson-task { border-left: 3px solid var(--app-accent); padding: 8px 14px; background: var(--app-surface-soft); }
.lesson-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }
.studio-button { border: 1px solid var(--app-header-border); color: var(--app-text-main); background: var(--app-surface-soft); border-radius: 8px; padding: 9px 14px; font: inherit; font-size: 13px; cursor: pointer; }
.studio-button.primary { background: var(--app-accent-soft); border-color: var(--app-accent); color: var(--app-accent); }
.studio-button:disabled { opacity: .4; cursor: default; }
button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible { outline: 2px solid var(--app-accent); outline-offset: 3px; }
.workbench-heading { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 16px; } .workbench-heading h2 { margin: 0; } .workbench-heading span { font-size: 12px; color: var(--app-text-muted); }
.workbench-layout { display: grid; grid-template-columns: minmax(0, 1fr) 180px; gap: 22px; align-items: start; }
.paper-column { min-width: 0; } .seal-paper { width: 100%; max-width: 560px; display: block; margin: auto; aspect-ratio: 1; border-radius: 8px; } .export-seal { margin-top: 12px; }
.studio-controls { display: grid; gap: 15px; } label { display: block; font-size: 13px; line-height: 1.6; }
input:not([type=checkbox]):not([type=range]), select, textarea { width: 100%; box-sizing: border-box; background: var(--app-surface-strong); color: var(--app-text-main); border: 1px solid var(--app-header-border); padding: 9px; border-radius: 8px; margin-top: 7px; font: inherit; }
input[type=range] { width: 100%; margin: 10px 0 0; accent-color: var(--app-accent); } .check-label { display: flex; gap: 8px; align-items: center; } input[type=checkbox] { accent-color: var(--app-accent); }
.control-note { font-size: 12px; margin: 0; } .notice { color: var(--app-accent-alt); font-size: 13px; }
.notebook textarea { resize: vertical; min-height: 110px; } .notebook small { text-align: right; }
@media(max-width: 1100px) { .studio-layout { grid-template-columns: 210px minmax(0, 1fr); gap: 14px; } .workbench-layout { grid-template-columns: minmax(0, 1fr); } .studio-controls { grid-template-columns: repeat(2, minmax(0, 1fr)); } .control-note { grid-column: 1 / -1; } }
@media(max-width: 700px) { .art-studio { padding: 12px; } .studio-layout { grid-template-columns: minmax(0, 1fr); } .lesson-panel { position: static; } .lesson-panel nav { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); } .panel { padding: 16px; } .lesson-button { padding: 10px 6px; gap: 6px; font-size: 12px; } .studio-hero { align-items: flex-start; flex-wrap: wrap; gap: 5px; } .switch-link { margin-bottom: 8px; } }
</style>

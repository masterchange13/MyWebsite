<template>
  <div class="calligraphy-quiz">
    <header class="quiz-header">
      <div><span class="eyebrow">{{ $t("ENTERTAINMENT / CALLIGRAPHY") }}</span><h1>{{ $t("书法学习") }}</h1><p>{{ $t("从一道选择题开始，认识笔墨与字形。") }}</p></div>
      <router-link to="/calligraphy/practice">{{ $t("课程与手写练习 →") }}</router-link>
    </header>
    <div class="quiz-layout">
      <aside class="quiz-sidebar panel">
        <h2>{{ $t("学习范围") }}</h2>
        <div class="categories" role="group" :aria-label="$t(&quot;选择学习分类&quot;)">
          <button :aria-pressed="state.category === 'all'" :class="{ active: state.category === 'all' }" @click="restart({ category: 'all' })"><span>{{ $t("全部题目") }}</span><small>{{ $t("四类知识 ·") }} {{ questions.length }} {{ $t("题") }}</small></button>
          <button v-for="category in categories" :key="category.id" :aria-pressed="state.category === category.id" :class="{ active: state.category === category.id }" @click="restart({ category: category.id })"><span>{{ category.name }}</span><small>{{ category.description }} · {{ categoryCount(category.id) }} {{ $t("题") }}</small></button>
        </div>
        <label class="mode-label">{{ $t("学习方式") }}<select :value="state.mode" @change="restart({ mode: $event.target.value })"><option value="sequential">{{ $t("顺序学习") }}</option><option value="random">{{ $t("随机学习") }}</option></select></label>
        <div class="study-scope" role="group" :aria-label="$t(&quot;题目范围&quot;)">
          <button :class="{ active: !state.review }" :aria-pressed="!state.review" @click="restart({ review: false })">{{ $t("全部学习") }}</button>
          <button :class="{ active: state.review }" :aria-pressed="state.review" @click="restart({ review: true })">{{ $t("错题复习 ·") }} {{ wrongIds.length }}</button>
        </div>
        <p class="muted">{{ $t("切换分类或方式将开始新一轮，保留学习记录。随机学习每轮不重复出题。") }}</p>
        <div class="learning-record"><strong>{{ learned }} / {{ questions.length }}</strong><span>{{ $t("已学习 · 最近答对") }} {{ correctLatest }} {{ $t("题") }}</span><small>{{ $t("错题以最近一次提交为准。") }}</small></div>
      </aside>
      <main class="quiz-main">
        <p class="save-state" role="status">{{ $t(saveStatus) }} {{ $t("· 仅保存在当前浏览器，按账号区分") }}</p>
        <section v-if="!state.queue.length" class="panel empty-state">
          <span class="eyebrow">{{ $t("REVIEW") }}</span><h2>{{ $t("当前分类没有错题") }}</h2><p>{{ $t("完成答题后，答错的题会出现在这里。") }}</p><button class="primary" @click="restart({ review: false })">{{ $t("开始学习") }}</button>
        </section>
        <section v-else-if="state.finished" class="panel round-result" aria-live="polite">
          <span class="eyebrow">{{ $t("ROUND COMPLETE") }}</span><h2>{{ $t("本轮学习完成") }}</h2><p class="score">{{ roundCorrect }} <span>/ {{ state.queue.length }} {{ $t("题答对") }}</span></p><p>{{ $t("正确率") }} {{ Math.round(roundCorrect / state.queue.length * 100) }}{{ $t("% · 每道题都可以结合解析再理解一次。") }}</p>
          <div class="actions"><button class="primary" @click="restart()">{{ $t("再学一轮") }}</button><button @click="restart({ review: true })">{{ $t("复习当前分类错题") }}</button><button @click="state.finished = false; state.position = 0">{{ $t("回看本轮答案") }}</button></div>
        </section>
        <section v-else class="panel question-panel">
          <div class="question-meta"><span>{{ categoryName(question.category) }} {{ $t("· 单项选择") }}</span><span>{{ $t("第") }} {{ state.position + 1 }} / {{ state.queue.length }} {{ $t("题") }}</span></div>
          <progress :value="Object.keys(state.answers).length" :max="state.queue.length" :aria-label="$t(&quot;本轮答题进度&quot;)" />
          <form @submit.prevent="submit">
            <fieldset :key="question.id">
              <legend>{{ question.prompt }}</legend>
              <label v-for="(option, index) in question.options" :key="index" class="answer-option" :class="{ selected: choice === index, correct: answered && index === question.answer, incorrect: answered && selectedAnswer === index && index !== question.answer }">
                <input v-model="choice" type="radio" name="answer" :value="index" :disabled="answered" /><span class="option-letter">{{ letters[index] }}</span><span>{{ option }}</span><small v-if="answered && index === question.answer">{{ $t("正确答案") }}</small><small v-else-if="answered && selectedAnswer === index">{{ $t("你的选择") }}</small>
              </label>
            </fieldset>
            <div v-if="answered" class="explanation" aria-live="polite"><h3>{{ selectedAnswer === question.answer ? $t("回答正确") : $t("再理解一下 · 正确答案 {0}", [letters[question.answer]]) }}</h3><p>{{ question.explanation }}</p></div>
            <div class="actions"><button type="button" :disabled="state.position === 0" @click="state.position--">{{ $t("上一题") }}</button><button v-if="!answered" class="primary" type="submit" :disabled="choice === null">{{ $t("提交答案") }}</button><button v-else class="primary" type="button" @click="next">{{ state.position === state.queue.length - 1 ? $t("查看本轮结果") : $t("下一题") }}</button></div>
          </form>
        </section>
        <footer class="quiz-notes"><p>{{ $t("入门题以楷书基础观察为主。“构造”侧重部件组合，“结字”侧重字内布局，两者相互联系。理解后可进入手写练习。") }}</p><span>{{ $t("延伸阅读：") }}</span><a v-for="reference in references" :key="reference.url" :href="reference.url" target="_blank" rel="noopener noreferrer">{{ reference.title }} ↗</a></footer>
      </main>
    </div>
  </div>
</template>

<script setup>
import { t as uiText } from '@/i18n'

import { computed, ref, watch } from 'vue'
import { useUserStore } from '@/stores/userStore'
import { calligraphyQuestions as questions, questionCategories as categories, calligraphyReferences as references } from './calligraphyQuestions.js'
import { createRound, restoreQuiz, submitAnswer, nextQuestion, wrongQuestionIds, questionById, quizStorageKey } from '@/utils/calligraphyQuiz.js'

const userStore = useUserStore()
const state = ref(createRound())
const saveStatus = ref(uiText("学习记录自动保存"))
let activeKey = ''
watch(() => userStore.user.name, username => {
  activeKey = quizStorageKey(username)
  try { state.value = restoreQuiz(JSON.parse(localStorage.getItem(activeKey) || 'null')); saveStatus.value = uiText("学习记录自动保存") }
  catch { state.value = createRound(); saveStatus.value = uiText("未能读取学习记录，本轮仍可正常学习") }
}, { immediate: true, flush: 'sync' })
watch(state, value => {
  try { localStorage.setItem(activeKey, JSON.stringify(value)); saveStatus.value = uiText("学习记录已保存") }
  catch { saveStatus.value = uiText("本次记录未能保存，请检查浏览器存储空间") }
}, { deep: true })

const letters = ['A', 'B', 'C', 'D']
const question = computed(() => questionById[state.value.queue[state.value.position]])
const selectedAnswer = computed(() => state.value.answers[question.value?.id])
const answered = computed(() => Number.isInteger(selectedAnswer.value))
const choice = ref(null)
watch(() => [question.value?.id, selectedAnswer.value, state.value], () => { choice.value = answered.value ? selectedAnswer.value : null }, { immediate: true })
const wrongIds = computed(() => wrongQuestionIds(state.value.records))
const learned = computed(() => Object.keys(state.value.records).length)
const correctLatest = computed(() => learned.value - wrongIds.value.length)
const roundCorrect = computed(() => state.value.queue.filter(id => state.value.answers[id] === questionById[id].answer).length)
const categoryCount = id => questions.filter(item => item.category === id).length
const categoryName = id => categories.find(item => item.id === id)?.name || ''
function restart(options = {}) { state.value = createRound(state.value.records, { category: state.value.category, mode: state.value.mode, review: state.value.review, ...options }) }
function submit() { submitAnswer(state.value, choice.value) }
function next() { nextQuestion(state.value) }
</script>

<style scoped>
.calligraphy-quiz { max-width: 1160px; margin: 0 auto; padding: 28px; color: var(--app-text-main); }
.quiz-header { display: flex; justify-content: space-between; align-items: center; gap: 20px; margin-bottom: 25px; }
.eyebrow { color: var(--app-accent); font-size: 11px; letter-spacing: .15em; }
h1 { margin: 10px 0; font-size: 30px; } h2 { font-size: 18px; margin: 0 0 18px; }
p { line-height: 1.8; } .quiz-header p { margin: 0; color: var(--app-text-muted); }
a { color: var(--app-accent); text-decoration: none; } .quiz-header a { white-space: nowrap; font-size: 14px; }
.quiz-layout { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 24px; align-items: start; }
.panel { background: var(--app-surface); border: 1px solid var(--app-header-border); border-radius: var(--app-radius-md, 16px); padding: 24px; min-width: 0; }
.quiz-main { min-width: 0; } .save-state { margin: 0 0 12px; color: var(--app-text-muted); font-size: 12px; }
button, select { font: inherit; font-size: 14px; color: var(--app-text-main); background: var(--app-surface-soft); border: 1px solid var(--app-header-border); border-radius: 9px; padding: 10px 14px; }
button { cursor: pointer; min-height: 42px; } button:disabled { cursor: default; opacity: .45; }
button.primary, button.active { color: var(--app-accent); background: var(--app-accent-soft); border-color: var(--app-accent); }
.categories { display: grid; gap: 7px; } .categories button { text-align: left; padding: 12px; } .categories span { display: block; font-weight: 600; }
small, .muted { color: var(--app-text-muted); font-size: 12px; line-height: 1.7; } .categories small { display: block; margin-top: 4px; }
.mode-label { display: grid; gap: 8px; font-size: 13px; margin-top: 24px; } select { width: 100%; background: var(--app-surface-strong); }
.study-scope { display: flex; gap: 7px; margin-top: 14px; } .study-scope button { flex: 1; font-size: 12px; padding: 9px 5px; }
.learning-record { border-top: 1px solid var(--app-header-border); padding-top: 18px; margin-top: 20px; display: grid; gap: 8px; }
.learning-record strong { font-size: 26px; } .learning-record span { font-size: 13px; }
.question-meta { display: flex; justify-content: space-between; gap: 12px; font-size: 13px; color: var(--app-text-muted); }
progress { width: 100%; height: 5px; margin: 18px 0 30px; accent-color: var(--app-accent); }
fieldset { border: 0; padding: 0; margin: 0; min-width: 0; } legend { font-size: 21px; line-height: 1.7; font-weight: 600; padding: 0; margin-bottom: 24px; width: 100%; overflow-wrap: anywhere; }
.answer-option { display: flex; align-items: center; gap: 12px; padding: 15px; border: 1px solid var(--app-header-border); border-radius: 10px; margin: 12px 0; line-height: 1.7; cursor: pointer; font-size: 14px; overflow-wrap: anywhere; }
.answer-option input { accent-color: var(--app-accent); flex-shrink: 0; } .option-letter { color: var(--app-text-muted); font-weight: 600; } .answer-option small { margin-left: auto; flex-shrink: 0; }
.answer-option.selected { border-color: var(--app-accent); background: var(--app-accent-soft); }
.answer-option.correct { border-color: #409969; background: rgb(64 153 105 / 12%); } .answer-option.incorrect { border-color: #c76056; background: rgb(199 96 86 / 10%); }
.explanation { background: var(--app-surface-soft); border-left: 3px solid var(--app-accent); padding: 15px 18px; margin-top: 24px; } .explanation h3 { font-size: 15px; margin: 0; } .explanation p { font-size: 14px; margin-bottom: 0; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 25px; } .quiz-notes { padding: 8px 3px; font-size: 12px; color: var(--app-text-muted); } .quiz-notes a { display: inline-block; margin: 5px 12px 5px 0; }
.round-result, .empty-state { padding: 38px; } .round-result h2, .empty-state h2 { margin-top: 15px; } .score { font-size: 48px; margin: 20px 0 0; color: var(--app-accent); } .score span { font-size: 16px; color: var(--app-text-muted); }
button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid var(--app-accent); outline-offset: 3px; }
@media (max-width: 800px) { .quiz-layout { grid-template-columns: 1fr; } .categories { grid-template-columns: repeat(5, minmax(0, 1fr)); } .categories button { text-align: center; padding: 10px 3px; } .categories small, .learning-record { display: none; } .quiz-sidebar .mode-label { margin-top: 15px; } .quiz-sidebar .muted { margin-bottom: 0; } }
@media (max-width: 520px) { .calligraphy-quiz { padding: 16px 10px; } .quiz-header { align-items: flex-start; flex-direction: column; gap: 12px; } h1 { font-size: 26px; } .panel { padding: 18px 14px; } .categories button { font-size: 13px; } .answer-option { padding: 12px 9px; gap: 8px; flex-wrap: wrap; } .answer-option > span:last-of-type { flex: 1; min-width: 0; } .answer-option small { width: 100%; text-align: right; } legend { font-size: 18px; } .actions button { flex: 1; } }
</style>

import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { computed } from 'vue'
import { parse } from '@vue/compiler-sfc'
import { parse as parseTemplate } from '@vue/compiler-dom'
import { t, setLocale, localizeData, translateServerMessage } from '../src/i18n/index.js'
import { getOrderedTopLevelMenu } from '../src/utils/siteSettings.js'
import { createRound, submitAnswer } from '../src/utils/calligraphyQuiz.js'
import { calligraphyQuestions } from '../src/Components/arts/calligraphyQuestions.js'
import { getErrorMessage } from '../src/utils/requestError.js'

test('switching languages updates existing menu and metadata objects reactively', () => {
  setLocale('zh-CN')
  const menu = computed(() => getOrderedTopLevelMenu([], {}))
  assert.equal(menu.value.find(item => item.id === 'tools').label, '工具')
  const source = { label: '保存', id: '/timer' }
  const labels = localizeData(source)
  const label = computed(() => labels.label)
  assert.equal(label.value, '保存')
  setLocale('en')
  assert.equal(menu.value.find(item => item.id === 'tools').label, 'Tools')
  assert.equal(label.value, 'Save')
  assert.equal(source.label, '保存')
  assert.equal(labels.id, '/timer')
  assert.equal(t('__proto__'), '__proto__')
  assert.equal(t('constructor'), 'constructor')
  setLocale('zh-CN')
  assert.equal(label.value, '保存')
})

test('quiz translation preserves question ids, option order, answers and progress', () => {
  const state = createRound()
  submitAnswer(state, 1)
  const saved = JSON.stringify(state)
  const question = calligraphyQuestions[0]
  const prompt = question.prompt
  const answer = question.answer
  setLocale('en')
  assert.notEqual(question.prompt, prompt)
  assert.match(question.prompt, /centered-tip/)
  assert.equal(question.answer, answer)
  assert.equal(question.id, 'brush-1')
  assert.equal(JSON.stringify(state), saved)
  assert.equal(t('第 {0} 周', [5]), 'Week 5')
  setLocale('zh-CN')
  assert.equal(question.prompt, prompt)
})

test('business errors and backend messages use the selected language', () => {
  setLocale('en')
  assert.match(getErrorMessage({ response: { status: 400, data: { message: '用户名或密码错误' } } }), /Incorrect username or password/)
  assert.match(getErrorMessage({ response: { status: 403, data: { message: '请先在插件市场安装此工具，安装后才能使用。' } } }), /Install this tool/)
  assert.doesNotMatch(translateServerMessage('未知的服务器错误详情'), /[\u3400-\u9fff]/u)
  setLocale('zh-CN')
  assert.equal(t('Logout'), '退出登录')
})

test('translation placeholders are preserved', () => {
  const messages = JSON.parse(fs.readFileSync(new URL('../src/i18n/en.json', import.meta.url), 'utf8'))
  for (const [source, value] of Object.entries(messages)) {
    assert.equal(typeof value, 'string')
    assert.deepEqual([...source.matchAll(/\{\d+\}/g)].map(match => match[0]).sort(), [...value.matchAll(/\{\d+\}/g)].map(match => match[0]).sort(), source)
  }
})

test('visible Chinese template text is routed through the translation function', () => {
  const missed = []
  function scan(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name)
      if (entry.isDirectory()) scan(file)
      else if (file.endsWith('.vue')) {
        const { descriptor } = parse(fs.readFileSync(file, 'utf8'))
        if (!descriptor.template) continue
        function visit(node) {
          if (['code', 'pre', 'script', 'style'].includes(node.tag)) return
          if (node.type === 2 && /[\u3400-\u9fff]/u.test(node.content)) missed.push(`${file}: ${node.content.trim()}`)
          for (const property of node.props || []) {
            if (property.type === 6 && ['label', 'placeholder', 'title', 'alt', 'aria-label'].includes(property.name) && /[\u3400-\u9fff]/u.test(property.value?.content || '')) missed.push(`${file}: ${property.value.content}`)
          }
          for (const child of node.children || []) visit(child)
        }
        visit(parseTemplate(descriptor.template.content))
      }
    }
  }
  scan(fileURLToPath(new URL('../src', import.meta.url)))
  assert.deepEqual(missed, [])
})

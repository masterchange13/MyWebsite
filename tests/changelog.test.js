import assert from 'node:assert/strict'
import test from 'node:test'
import { releaseText, changeKinds } from '../src/utils/changelog.js'
import { getOrderedTopLevelMenu } from '../src/utils/siteSettings.js'
import { managementReturnPath } from '../src/utils/management.js'

test('saved navigation gains a changelog without duplicating or reordering existing entries', () => {
  const menu = getOrderedTopLevelMenu(['tools', 'blog', 'research'], {})
  assert.equal(menu.filter(item => item.id === 'changelog').length, 1)
  assert.equal(menu.find(item => item.id === 'changelog').path, '/changelog')
  assert.deepEqual(menu.filter(item => ['tools', 'blog', 'research'].includes(item.id)).map(item => item.id), ['tools', 'blog', 'research'])
  assert.equal(managementReturnPath('/manage/releases'), '/manage/releases')
})

test('release notes switch languages while preserving authored content', () => {
  const note = { title: '中文标题', content: '<b>中文原文</b>\n第二行', title_en: 'English title', content_en: '<b>Original English</b>\nSecond line' }
  assert.deepEqual(releaseText(note, 'zh-CN'), { title: note.title, content: note.content })
  assert.deepEqual(releaseText(note, 'en'), { title: note.title_en, content: note.content_en })
  assert.deepEqual(changeKinds.map(item => item.id), ['added', 'improved', 'fixed', 'security'])
})

import assert from 'node:assert/strict'
import test from 'node:test'
import { getOrderedSubmenuItems, getOrderedTopLevelMenu } from '../src/utils/siteSettings.js'

test('existing media preferences gain the ebooks route without losing existing entries', () => {
  const media = getOrderedSubmenuItems('media', ['music', 'video', 'document', 'transfer', 'todoList'])
  assert.equal(media.find(item => item.id === 'ebooks')?.path, '/ebooks')
  assert.deepEqual(media.filter(item => item.id !== 'ebooks').map(item => item.id), ['music', 'video', 'document', 'transfer', 'todoList'])
})

test('terminal is present in tools even for saved menus predating the feature', () => {
  const tools = getOrderedSubmenuItems('tools', ['calculator', 'timer', 'qiMen', 'agent'])
  assert.equal(tools.find(item => item.id === 'terminal')?.path, '/terminal')
  assert.equal(tools.filter(item => item.id === 'terminal').length, 1)
})

test('old saved menus gain Entertainment with both learning routes', () => {
  const menus = getOrderedTopLevelMenu(['tools', 'media', 'blog'], {})
  assert.deepEqual(menus.filter(m => ['tools', 'media', 'blog'].includes(m.id)).map(m => m.id), ['tools', 'media', 'blog'])
  const group = menus.find(m => m.id === 'entertainment')
  assert.equal(group.label, '娱乐')
  assert.deepEqual(group.items.map(m => m.path), ['/calligraphy', '/sealCarving'])
  assert.deepEqual(getOrderedSubmenuItems('entertainment', ['sealCarving', 'calligraphy']).map(m => m.id), ['sealCarving', 'calligraphy'])
})

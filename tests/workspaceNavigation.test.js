import assert from 'node:assert/strict'
import test from 'node:test'
import { getOrderedTopLevelMenu } from '../src/utils/siteSettings.js'
import { installedMenu } from '../src/utils/pluginAccess.js'
import { prominentNavigation, primaryNavigation, navigationSections, currentNavigation } from '../src/utils/workspaceNavigation.js'

test('compact navigation preserves menu order and all allowed routes remain discoverable', () => {
  const available = getOrderedTopLevelMenu([], {})
  const order = ['research', 'blog', 'tools', 'media']
  const entries = [...order.map(id => available.find(item => item.id === id)), ...available.filter(item => !order.includes(item.id))]
  const primary = primaryNavigation(entries, 3)
  assert.deepEqual(primary.map(entry => entry.id), ['research', 'blog', 'tools'])
  const expected = entries.flatMap(entry => entry.items || [entry]).map(item => item.path).sort()
  const actual = navigationSections(entries).flatMap(section => section.items).map(item => item.path).sort()
  assert.deepEqual(actual, expected)
  assert.equal(new Set(actual).size, actual.length)
})

test('feature search respects installed permissions and searches descriptions or English identifiers', () => {
  const available = installedMenu(getOrderedTopLevelMenu([], {}), [])
  assert.equal(navigationSections(available, 'timer').length, 0)
  const all = navigationSections(available).flatMap(section => section.items)
  assert.ok(all.every(item => !['/terminal', '/video', '/timer'].includes(item.path)))
  assert.equal(navigationSections(available, 'research').flatMap(section => section.items)[0].path, '/research')
  assert.equal(navigationSections(available, '论文').flatMap(section => section.items)[0].path, '/research')
  assert.equal(navigationSections(available, 'DOES NOT EXIST').length, 0)
})

test('current page matching supports nested pages without matching unrelated route prefixes', () => {
  const entries = getOrderedTopLevelMenu([], {})
  assert.equal(currentNavigation(entries, '/documentDetail/23').id, 'blog')
  assert.equal(currentNavigation(entries, '/calligraphy/practice').parentId, 'entertainment')
  assert.equal(currentNavigation(entries, '/research-other'), null)
})

test('plugin marketplace remains a prominent entry even without any installed tools', () => {
  const entries = installedMenu(getOrderedTopLevelMenu([], {}), [])
  assert.deepEqual(prominentNavigation(entries).map(entry => entry.path), ['/getDocument', '/author', '/plugins'])
  assert.equal(prominentNavigation(entries).filter(entry => entry.id === 'plugins').length, 1)
})

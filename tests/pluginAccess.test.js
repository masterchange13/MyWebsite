import assert from 'node:assert/strict'
import test from 'node:test'
import { builtinForPath, canOpenPath, installedMenu } from '../src/utils/pluginAccess.js'
import { getOrderedTopLevelMenu } from '../src/utils/siteSettings.js'

test('all built-in routes and their nested pages require a usable installation', () => {
  assert.equal(builtinForPath('/calligraphy/practice'), '/calligraphy')
  assert.equal(canOpenPath('/timer', []), false)
  assert.equal(canOpenPath('/calligraphy/practice', []), false)
  for (const plugin of [{ installed: false, can_use: true }, { installed: true, can_use: false }]) assert.equal(canOpenPath('/timer', [{ builtin_route: '/timer', ...plugin }]), false)
  assert.equal(canOpenPath('/timer', [{ builtin_route: '/timer', installed: true, can_use: true }]), true)
  assert.equal(canOpenPath('/plugins', []), true)
})

test('uninstalled tools disappear from menus without changing stored menu order', () => {
  const menu = getOrderedTopLevelMenu([], {})
  const signature = JSON.stringify(menu)
  const filtered = installedMenu(menu, [{ builtin_route: '/calculator', installed: true, can_use: true }])
  assert.deepEqual(filtered.find(entry => entry.id === 'tools').items.map(item => item.path), ['/calculator'])
  assert.equal(filtered.some(entry => entry.id === 'entertainment'), false)
  assert.ok(filtered.some(entry => entry.id === 'plugins'))
  assert.equal(JSON.stringify(menu), signature)
})

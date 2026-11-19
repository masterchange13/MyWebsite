import assert from 'node:assert/strict'
import test from 'node:test'
import { cleanNotebook, sealCharacters, sealPositions } from '../src/utils/artsStudio.js'

test('traditional four-character reading order follows the right column first', () => {
  assert.deepEqual(sealPositions(4), [[410, 190], [410, 410], [190, 190], [190, 410]])
  assert.equal(sealPositions(1).length, 1)
  assert.ok(sealPositions(3, 'horizontal').every((p, i, points) => i === 0 || p[0] > points[i - 1][0]))
})
test('seal text handles Unicode characters and limits four visible characters', () => {
  assert.deepEqual(sealCharacters(' 宁 静 致 远 多'), ['宁', '静', '致', '远'])
  assert.equal(sealCharacters('𠮷祥如意').length, 4)
})
test('stored learning data restores zero borders and filters invalid completion records', () => {
  const book = cleanNotebook({ completed: ['a', 'a', 'old'], lesson: 'old', seal: { border: 0, fontSize: 999 } }, ['a', 'b'])
  assert.deepEqual(book.completed, ['a'])
  assert.equal(book.lesson, 'a')
  assert.equal(book.seal.border, 0)
  assert.equal(book.seal.fontSize, 240)
})
test('corrupt stored drawing points cannot send invalid coordinates to canvas', () => {
  const book = cleanNotebook({ strokes: [{ width: -1, points: [[NaN, 3], [-20, 900, 2], [10, 20]] }, null] }, ['first'])
  assert.deepEqual(book.strokes[0].points, [[0, 600, 1], [10, 20, 0.5]])
  assert.equal(book.strokes[0].width, 1)
})

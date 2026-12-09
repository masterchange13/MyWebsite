import assert from 'node:assert/strict'
import test from 'node:test'
import { researchMarkdown, noteFilename } from '../src/utils/researchNotes.js'
import { lessons, researchFields } from '../src/Components/research/content.js'
import { getOrderedTopLevelMenu } from '../src/utils/siteSettings.js'

test('existing saved menus gain a research entry for both mobile and desktop', () => {
  const entries = getOrderedTopLevelMenu(['tools', 'blog', 'plugins'], {})
  assert.equal(entries.filter(entry => entry.id === 'research').length, 1)
  assert.equal(entries.find(entry => entry.id === 'research').path, '/research')
  assert.deepEqual(entries.filter(entry => ['tools', 'blog', 'plugins'].includes(entry.id)).map(entry => entry.id), ['tools', 'blog', 'plugins'])
})
test('six bilingual learning units have actionable exercises', () => {
  assert.equal(new Set(lessons.map(unit => unit.id)).size, 6)
  for (const unit of lessons) {
    for (const pair of [unit.title, unit.summary, unit.task, ...unit.steps]) assert.ok(pair.length === 2 && pair.every(text => typeof text === 'string' && text.length))
  }
})
test('export retains personal notes and dates without unsafe file paths', () => {
  const note = { title: 'Reading / notes', status: 'doing', due_date: '2026-12-15', fields: { question: 'My original research question', findings: 'Some results' } }
  const text = researchMarkdown(note, researchFields.paper)
  assert.match(text, /My original research question/); assert.match(text, /2026-12-15/)
  assert.equal(noteFilename('../notes:one'), '.._notes_one.md')
  assert.equal(noteFilename(''), 'research-note.md')
})

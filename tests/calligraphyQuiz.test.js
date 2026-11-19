import assert from 'node:assert/strict'
import test from 'node:test'
import { calligraphyQuestions as questions, questionCategories } from '../src/Components/arts/calligraphyQuestions.js'
import { createRound, nextQuestion, questionById, quizStorageKey, restoreQuiz, submitAnswer, wrongQuestionIds } from '../src/utils/calligraphyQuiz.js'

test('four complete question groups contain valid options, answers and explanations', () => {
  assert.equal(questions.length, 40)
  assert.equal(new Set(questions.map(question => question.id)).size, 40)
  for (const category of questionCategories) assert.equal(questions.filter(question => question.category === category.id).length, 10)
  for (const question of questions) {
    assert.equal(question.options.length, 4)
    assert.ok(question.options[question.answer])
    assert.ok(question.explanation.length > 10)
  }
})

test('sequential learning follows question order and category filters', () => {
  assert.deepEqual(createRound().queue, questions.map(question => question.id))
  const state = createRound({}, { category: 'ink' })
  assert.equal(state.queue.length, 10)
  assert.ok(state.queue.every(id => questionById[id].category === 'ink'))
})

test('random rounds do not repeat and preserve their order and position on reload', () => {
  const state = createRound({}, { mode: 'random' }, () => 0)
  assert.equal(new Set(state.queue).size, questions.length)
  assert.notDeepEqual(state.queue, createRound().queue)
  submitAnswer(state, 1)
  nextQuestion(state)
  assert.deepEqual(restoreQuiz(JSON.parse(JSON.stringify(state))), state)
})

test('a round requires submission before moving on and counts each question only once', () => {
  const state = createRound()
  assert.equal(nextQuestion(state), false)
  assert.equal(submitAnswer(state, null), false)
  assert.equal(submitAnswer(state, 9), false)
  assert.equal(submitAnswer(state, 0), true)
  assert.equal(submitAnswer(state, 1), false)
  assert.equal(state.records[state.queue[0]].attempts, 1)
  nextQuestion(state)
  assert.equal(state.position, 1)
})

test('wrong answers are reviewed and corrected without losing the current review on reload', () => {
  const state = createRound()
  const id = state.queue[0]
  submitAnswer(state, (questionById[id].answer + 1) % 4)
  assert.deepEqual(wrongQuestionIds(state.records), [id])
  const review = createRound(state.records, { review: true })
  assert.deepEqual(review.queue, [id])
  submitAnswer(review, questionById[id].answer)
  assert.deepEqual(wrongQuestionIds(review.records), [])
  assert.equal(review.records[id].attempts, 2)
  assert.deepEqual(restoreQuiz(JSON.parse(JSON.stringify(review))).queue, [id])
  assert.equal(createRound(review.records, { review: true }).queue.length, 0)
})

test('completion occurs only after all questions have been answered', () => {
  const state = createRound({}, { category: 'composition' })
  for (let index = 0; index < state.queue.length; index++) {
    assert.equal(state.finished, false)
    submitAnswer(state, questionById[state.queue[state.position]].answer)
    nextQuestion(state)
  }
  assert.equal(state.finished, true)
  assert.equal(submitAnswer(state, 1), false)
  assert.equal(restoreQuiz(JSON.parse(JSON.stringify(state))).finished, true)
})

test('stored data is sanitized and cannot skip unanswered questions', () => {
  const state = restoreQuiz({ version: 1, category: 'brush', queue: ['brush-1', 'brush-1', 'deleted', 'ink-1', 'brush-2'], position: 99, finished: true, records: { 'deleted': { choice: 0 }, 'brush-1': { choice: 99 } }, answers: { 'brush-2': 2 } })
  assert.deepEqual(state.queue, ['brush-1', 'brush-2'])
  assert.deepEqual(state.records, {})
  assert.deepEqual(state.answers, {})
  assert.equal(state.position, 0)
  assert.equal(state.finished, false)
  for (const raw of [null, [], 'invalid', { version: 999 }]) assert.equal(restoreQuiz(raw).queue.length, 40)
  assert.notEqual(quizStorageKey('reader-a'), quizStorageKey('reader-b'))
})

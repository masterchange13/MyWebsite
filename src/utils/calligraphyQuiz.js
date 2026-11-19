import { calligraphyQuestions, questionCategories } from '../Components/arts/calligraphyQuestions.js'

export const questionById = Object.fromEntries(calligraphyQuestions.map(question => [question.id, question]))
const validChoice = value => Number.isInteger(value) && value >= 0 && value < 4
const object = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {}

export function quizStorageKey(username) {
  return `calligraphy-quiz:v1:${encodeURIComponent(username || 'guest')}`
}

export function wrongQuestionIds(records) {
  return calligraphyQuestions.filter(question => validChoice(records?.[question.id]?.choice) && records[question.id].choice !== question.answer).map(question => question.id)
}

export function createRound(records = {}, options = {}, random = Math.random) {
  const category = questionCategories.some(item => item.id === options.category) ? options.category : 'all'
  const mode = options.mode === 'random' ? 'random' : 'sequential'
  const review = options.review === true
  const wrong = new Set(wrongQuestionIds(records))
  const queue = calligraphyQuestions.filter(question => (category === 'all' || question.category === category) && (!review || wrong.has(question.id))).map(question => question.id)
  if (mode === 'random') {
    for (let index = queue.length - 1; index > 0; index--) {
      const target = Math.floor(random() * (index + 1))
      ;[queue[index], queue[target]] = [queue[target], queue[index]]
    }
  }
  return { version: 1, category, mode, review, queue, position: 0, answers: {}, finished: false, records }
}

export function restoreQuiz(raw) {
  const value = object(raw)
  const records = {}
  for (const question of calligraphyQuestions) {
    const record = object(value.records?.[question.id])
    if (validChoice(record.choice)) records[question.id] = { choice: record.choice, attempts: Math.min(1000000, Math.max(1, Number.isSafeInteger(record.attempts) ? record.attempts : 1)) }
  }
  const state = createRound(records, value)
  if (value.version !== 1 || !Array.isArray(value.queue)) return state
  const queue = [...new Set(value.queue)].filter(id => questionById[id] && (state.category === 'all' || questionById[id].category === state.category))
  if (!queue.length) return state
  // A review queue is a snapshot: keep corrected questions in the current round on reload.
  state.queue = queue
  for (const id of queue) {
    if (!validChoice(value.answers?.[id])) break
    state.answers[id] = value.answers[id]
  }
  const answered = Object.keys(state.answers).length
  const requested = Number.isSafeInteger(value.position) ? value.position : 0
  state.position = Math.max(0, Math.min(requested, answered, queue.length - 1))
  state.finished = value.finished === true && answered === queue.length
  return state
}

export function submitAnswer(state, choice) {
  const id = state.queue[state.position]
  if (state.finished || !questionById[id] || !validChoice(choice) || validChoice(state.answers[id])) return false
  state.answers[id] = choice
  state.records[id] = { choice, attempts: (state.records[id]?.attempts || 0) + 1 }
  return true
}

export function nextQuestion(state) {
  if (!state.queue.length || !validChoice(state.answers[state.queue[state.position]])) return false
  if (state.position < state.queue.length - 1) state.position++
  else state.finished = true
  return true
}

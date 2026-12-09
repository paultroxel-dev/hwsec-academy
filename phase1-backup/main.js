import { supabase, loadProgress, saveProgress } from './api.js'
import { esc, lessonHeader, contentBlock, readingsCard, stepCard, hwCard, quizCard } from './render.js'
import { showLogin } from './login.js'
import { gradeQuiz } from './quiz.js'

const app = document.querySelector('#app')
let lesson = null

async function start() {
  const { data: { session } } = await supabase.auth.getSession()
  if (session) showLesson('wk01_les01'); else showLogin(app, start)
}

async function showLesson(id) {
  const res = await fetch(`/lessons/${id}.json`)
  if (!res.ok) throw new Error(`Lesson file not found (${res.status})`)
  lesson = (await res.json()).lesson
  const p = await loadProgress(lesson.id)
  const picked = JSON.parse(p.quiz?.answer || '[]')
  app.innerHTML = `<button id="out">Sign out</button>
    <h1>${esc(lesson.title)}</h1>
    ${lessonHeader(lesson)}
    <h2>Learn</h2>
    ${(lesson.content || []).map(b => contentBlock(b)).join('')}
    ${readingsCard(lesson.readings)}
    <h2>Steps</h2>
    ${lesson.steps.map(s => stepCard(s, p[s.id])).join('')}
    <h2>Homework</h2>
    ${(lesson.homework || []).map(h => hwCard(h, p[h.id])).join('')}
    <h2>Quiz</h2>
    ${lesson.quiz.map((q, i) => quizCard(q, i, picked[i])).join('')}
    <button id="grade">Check quiz</button> <span id="score"></span>`
}

// Mark a card as having unsaved edits so a refresh never wipes it
for (const ev of ['input', 'change']) {
  app.addEventListener(ev, e => {
    const card = e.target.closest('[data-step]')
    if (card) card.dataset.dirty = '1'
  })
}

app.addEventListener('click', async e => {
  const t = e.target
  if (t.id === 'out') { await supabase.auth.signOut(); lesson = null; return start() }
  if (t.id === 'grade') return gradeQuiz(app, lesson)
  if (!t.classList.contains('save')) return
  const card = t.closest('.card')
  const done = card.querySelector('input[type=checkbox]').checked
  try {
    await saveProgress(lesson.id, card.dataset.step, card.querySelector('textarea').value, done)
    card.classList.toggle('done', done)
    delete card.dataset.dirty
    card.querySelector('.status').textContent = 'Saved ✓'
  } catch (err) { card.querySelector('.status').textContent = 'Error: ' + err.message }
})

// Sync: pull the latest progress when you return to the app, unless you have unsaved edits
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && lesson && !app.querySelector('[data-dirty]')) showLesson(lesson.id)
})

window.addEventListener('unhandledrejection', e => {
  app.innerHTML = `<div class="card"><p>Error: ${esc(e.reason?.message || String(e.reason))}</p>
    <button id="out">Sign out</button></div>`
})

start()

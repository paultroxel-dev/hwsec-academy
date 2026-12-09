import { esc } from '../render.js'
import { lessonStatus, currentStreak } from './data.js'

export function renderHome(data) {
  const { units, lessons, progress, rows } = data

  const orderedLessons = units.flatMap(unit =>
    unit.lessons.map(id => ({
      unit,
      id,
      lesson: lessons.get(id),
    }))
  )

  const current = orderedLessons.find(item => {
    if (!item.lesson) return false
    const status = lessonStatus(item.lesson, progress)
    return status.started && !status.complete
  })

  const unitOne = units.find(unit => String(unit.id) === '1')
  const firstId = unitOne?.lessons[0]
  const fallback = firstId ? {
    unit: unitOne,
    id: firstId,
    lesson: lessons.get(firstId),
  } : null

  const selected = current || fallback

  const currentCard = selected?.lesson
    ? `<div class="card">
        <h2>Current lesson</h2>
        <p>Unit ${esc(selected.unit.id)}</p>
        <h3>${esc(selected.lesson.title)}</h3>
        <p><a href="#/lesson/${encodeURIComponent(selected.id)}">Continue</a></p>
      </div>`
    : `<div class="card">
        <h2>Current lesson</h2>
        <p>The first lesson is not available yet.</p>
      </div>`

  const authored = [...lessons.values()].filter(Boolean)
  const stepsCompleted = authored.reduce((total, lesson) =>
    total + lessonStatus(lesson, progress).completedSteps, 0)
  const lessonsCompleted = authored.filter(lesson =>
    lessonStatus(lesson, progress).complete).length

  const unitCards = units.map(unit => {
    const unitLessons = unit.lessons
      .map(id => lessons.get(id))
      .filter(Boolean)

    const complete = unitLessons.filter(lesson =>
      lessonStatus(lesson, progress).complete).length

    const planned = unit.status === 'planned'
    const title = `${unit.title}${planned ? ' (roadmap)' : ''}`
    const heading = planned
      ? esc(title)
      : `<a href="#/unit/${encodeURIComponent(unit.id)}">${esc(title)}</a>`

    return `<div class="card"${planned ? ' style="opacity: .55"' : ''}>
      <h3>${heading}</h3>
      <p>${esc(unit.description)}</p>
      <p>${complete} of ${unitLessons.length} authored lessons complete</p>
    </div>`
  }).join('')

  return `<h1>Welcome back</h1>
    ${currentCard}
    <div class="card">
      <strong>Steps completed:</strong> ${stepsCompleted} &nbsp;
      <strong>Lessons completed:</strong> ${lessonsCompleted} &nbsp;
      <strong>Current streak:</strong> ${currentStreak(rows)} days
    </div>
    <h2>Units</h2>
    ${unitCards}`
}

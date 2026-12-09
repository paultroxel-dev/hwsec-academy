import { esc } from '../render.js'
import { lessonStatus } from './data.js'

export function renderUnit(data, id) {
  const { units, lessons, progress } = data
  const unit = units.find(item => String(item.id) === String(id))

  if (!unit) {
    return `<div class="card">
      <h1>Unit not found</h1>
      <p>We couldn't find that unit.</p>
      <p><a href="#/home">Back to Home</a></p>
    </div>`
  }

  const lessonCards = unit.lessons.map(lessonId => {
    const lesson = lessons.get(lessonId)

    if (!lesson) {
      return `<div class="card" style="opacity: .55">
        <p>Coming soon — lesson not yet released</p>
      </div>`
    }

    const status = lessonStatus(lesson, progress)
    let icon = '🔒'
    let label = 'Not started'

    if (status.complete) {
      icon = '✓'
      label = 'Complete'
    } else if (status.started) {
      icon = '◐'
      label = 'In progress'
    }

    return `<div class="card">
      <p><span aria-label="${label}">${icon}</span>
        <a href="#/lesson/${encodeURIComponent(lessonId)}">
          ${esc(lesson.title)}
        </a>
      </p>
      <p>${label}</p>
    </div>`
  }).join('')

  return `<h1>${esc(unit.title)}</h1>
    <p>${esc(unit.description)}</p>
    <h2>Lessons</h2>
    ${lessonCards || '<p>No lessons listed yet.</p>'}
    <p><a href="#/home">Back to Home</a></p>`
}

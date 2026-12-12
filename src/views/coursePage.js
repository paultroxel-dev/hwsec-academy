import { esc } from '../render.js'
import { lessonStatus } from './data.js'
import { loadCatalogProgress } from './catalog.js'
import { loadCourse, loadManifest, loadCourseLesson } from './courses.js'

const LABEL = { 'in-progress': 'In progress', building: 'Building', planned: 'Planned' }
const courseHref = id =>
  id === 'hardware-security' ? '#/unit/1' : `#/course/${encodeURIComponent(id)}`

export function renderCourseTiles(catalog) {
  if (!catalog) return ''
  return '<h2>Courses</h2>' + catalog.courses.map(c => {
    const planned = c.status === 'planned'
    const title = planned
      ? esc(c.title)
      : `<a href="${courseHref(c.id)}">${esc(c.title)}</a>`
    return `<div class="card"${planned ? ' style="opacity: .55"' : ''}>
      <h3>${title}</h3>
      <p>${esc(c.subtitle || '')}</p>
      <p>${esc(LABEL[c.status] || c.status)}</p>
    </div>`
  }).join('')
}

export async function loadCoursePage(courseId) {
  const [course, manifest, { progress }] = await Promise.all([
    loadCourse(courseId),
    loadManifest(courseId),
    loadCatalogProgress(),
  ])
  if (!course) return null
  const lessons = await Promise.all((manifest?.lessons || []).map(async file =>
    ({ file, lesson: await loadCourseLesson(courseId, file) })))
  return { course, lessons, progress }
}

export function renderCoursePage({ course, lessons, progress }) {
  const lessonCards = lessons.map(({ file, lesson }) => {
    if (!lesson) {
      return `<div class="card"><p>${esc(file)}: not yet released</p></div>`
    }
    const s = lessonStatus(lesson, progress)
    const state = s.complete ? 'Complete ✓' : s.started ? 'In progress' : 'Not started'
    const href = `#/course/${encodeURIComponent(course.id)}/${encodeURIComponent(file)}`
    return `<div class="card">
      <h3><a href="${href}">${esc(lesson.title)}</a></h3>
      <p>${s.completedSteps} of ${lesson.steps.length} steps done</p>
      <p>${state}</p>
    </div>`
  }).join('')

  return `<button id="out">Sign out</button>
    <h1>${esc(course.title)}</h1>
    <p>${esc(course.subtitle || '')}</p>
    <p><a href="#/home">Back to Home</a></p>
    <h2>Lessons</h2>
    ${lessonCards}`
}

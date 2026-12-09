import { esc } from '../render.js'
import { lessonStatus, currentStreak } from './data.js'
import { loadCatalog, loadCatalogProgress } from './catalog.js'

export async function dashboardView() {
  const [catalog, progressData] = await Promise.all([
    loadCatalog(),
    loadCatalogProgress(),
  ])

  const completed = catalog.filter(item =>
    lessonStatus(item.lesson, progressData.progress).complete
  )

  const stepsCompleted = catalog.reduce((total, item) =>
    total + lessonStatus(item.lesson, progressData.progress).completedSteps,
  0)

  const badges = completed
    .map(item => item.lesson.completion_badge)
    .filter(badge => typeof badge === 'string' && badge.trim())

  const badgeHtml = badges.length
    ? badges.map(badge =>
      `<span style="display:inline-block; padding:.3rem .6rem;
        margin:.2rem; border:1px solid #567; border-radius:1rem">
        ${esc(badge)}</span>`
    ).join('')
    : '<p>No badges earned yet.</p>'

  return {
    html: `<h1>Dashboard</h1>
      <div class="card">
        <h2>Lessons completed</h2>
        <p>${completed.length} of ${catalog.length} authored lessons</p>
      </div>
      <div class="card">
        <h2>Steps completed</h2>
        <p>${stepsCompleted}</p>
      </div>
      <div class="card">
        <h2>Current streak</h2>
        <p>${currentStreak(progressData.rows)} days</p>
        <small>Approximate: based on the latest update to progress rows.</small>
      </div>
      <div class="card">
        <h2>Badges</h2>
        ${badgeHtml}
      </div>`,
  }
}

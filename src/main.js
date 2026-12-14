
import { supabase, loadProgress, saveProgress } from './api.js'
import {
  esc, lessonHeader, contentBlock, readingsCard,
  stepCard, hwCard, quizCard
} from './render.js'
import { showLogin } from './login.js'
import { gradeQuiz } from './quiz.js'
import { getRoute, goHome, startRouter } from './router.js'
import { loadSiteData, loadLesson } from './views/data.js'
import { loadCourseCatalog, loadCourseLesson } from './views/courses.js'
import { renderCourseTiles, loadCoursePage, renderCoursePage } from './views/coursePage.js'
import { renderHome } from './views/home.js'
import { renderUnit } from './views/unit.js'
import { glossaryView } from './views/glossary.js'
import { hardwareView } from './views/hardware.js'
import { datasheetsView } from './views/datasheets.js'
import { appendixView } from './views/appendix.js'
import { resourcesView } from './views/resources.js'
import { careerView } from './views/career.js'
import { logbookView } from './views/logbook.js'
import { verifyView } from './views/verify.js'
import { cheatsheetView } from './views/cheatsheet.js'
import { dashboardView } from './views/dashboard.js'

const app = document.querySelector('#app')
const navigation = document.querySelector('#navigation')

let lesson = null
let signedIn = false
let routeVersion = 0

const contentViews = {
  glossary: glossaryView,
  hardware: hardwareView,
  datasheets: datasheetsView,
  appendix: appendixView,
  resources: resourcesView,
  career: careerView,
  logbook: logbookView,
  verify: verifyView,
  cheatsheet: cheatsheetView,
  dashboard: dashboardView,
}

async function showNavigation() {
  let courseLinks = ''
  try {
    const { courses } = await loadCourseCatalog()
    courseLinks = courses.map(c => {
      const href = c.id === 'hardware-security'
        ? '#/unit/1'
        : `#/course/${encodeURIComponent(c.id)}`
      return `<a href="${href}">${esc(c.title)}</a>`
    }).join('')
  } catch (err) {
    courseLinks = ''
  }
  navigation.innerHTML = `
    <a href="#/home">Home</a>
    <details>
      <summary>Courses</summary>
      <div class="more-links">${courseLinks}</div>
    </details>
    <a href="#/appendix">Appendix</a>
    <a href="#/hardware">Hardware</a>
    <a href="#/glossary">Glossary</a>
    <a href="#/resources">Resources</a>
    <details>
      <summary>More</summary>
      <div class="more-links">
        <a href="#/datasheets">Datasheets</a>
        <a href="#/career">Career</a>
        <a href="#/logbook">Logbook</a>
        <a href="#/verify">Verify</a>
        <a href="#/cheatsheet">Cheatsheet</a>
        <a href="#/dashboard">Dashboard</a>
      </div>
    </details>`
}

function afterLogin() {
  signedIn = true
  if (window.location.hash === '#/home') {
    renderRoute(getRoute())
  } else {
    goHome()
  }
}

async function start() {
  const { data: { session } } = await supabase.auth.getSession()
  signedIn = Boolean(session)
  startRouter(renderRoute)

  if (!signedIn) {
    navigation.innerHTML = ''
    showLogin(app, afterLogin)
  }
}

function renderRoute(route) {
  if (!signedIn || !route) return

  const version = ++routeVersion
  lesson = null
  showNavigation()

  if (route.name === 'lesson') {
    app.innerHTML = '<p>Loading lesson…</p>'
    showLesson(route.id, version).catch(err => {
      if (version !== routeVersion || !signedIn) return
      app.innerHTML = `<div class="card">
        <p>Error: ${esc(err.message)}</p>
        <a href="#/home">Back to Home</a>
      </div>`
    })
    return
  }

  if (route.name === 'courseLesson') {
    app.innerHTML = '<p>Loading lesson…</p>'
    showLesson(route.file, version, f => loadCourseLesson(route.courseId, f)).catch(err => {
      if (version !== routeVersion || !signedIn) return
      app.innerHTML = `<div class="card"><p>Error: ${esc(err.message)}</p>
        <a href="#/home">Back to Home</a></div>`
    })
    return
  }

  if (route.name === 'course') {
    app.innerHTML = '<p>Loading course…</p>'
    loadCoursePage(route.courseId).then(page => {
      if (version !== routeVersion || !signedIn) return
      app.innerHTML = page ? renderCoursePage(page)
        : '<div class="card"><h1>Course not found</h1><a href="#/home">Back to Home</a></div>'
    }).catch(err => {
      if (version !== routeVersion || !signedIn) return
      app.innerHTML = `<div class="card"><p>Error: ${esc(err.message)}</p>
        <a href="#/home">Back to Home</a></div>`
    })
    return
  }

  if (route.name === 'home' || route.name === 'unit') {
    app.innerHTML = '<p>Loading units and progress…</p>'
    Promise.all([loadSiteData(), loadCourseCatalog().catch(() => null)]).then(([data, catalog]) => {
      if (version !== routeVersion || !signedIn) return
      app.innerHTML = route.name === 'home'
        ? renderHome(data) + renderCourseTiles(catalog)
        : renderUnit(data, route.id)
    }).catch(err => {
      if (version !== routeVersion || !signedIn) return
      app.innerHTML = `<div class="card">
        <p>Could not load units or progress: ${esc(err.message)}</p>
        <p><a href="#/home">Back to Home</a></p>
      </div>`
    })
    return
  }

  if (contentViews[route.name]) {
    app.innerHTML = '<p>Loading content…</p>'
    contentViews[route.name]().then(view => {
      if (version !== routeVersion || !signedIn) return
      app.innerHTML = view.html
      if (view.mount) view.mount(app)
    }).catch(err => {
      if (version !== routeVersion || !signedIn) return
      app.innerHTML = `<div class="card">
        <p>Could not load content: ${esc(err.message)}</p>
        <p><a href="#/home">Back to Home</a></p>
      </div>`
    })
  }
}

async function showLesson(id, version, loader = loadLesson) {
  const loadedLesson = await loader(id)

  if (!signedIn || version !== routeVersion) return

  if (!loadedLesson) {
    app.innerHTML = `<div class="card">
      <h1>Lesson not yet released</h1>
      <p>This lesson is not available yet.</p>
      <a href="#/home">Back to Home</a>
    </div>`
    return
  }

  const p = await loadProgress(loadedLesson.id)

  if (!signedIn || version !== routeVersion) return

  lesson = loadedLesson
  const picked = JSON.parse(p.quiz?.answer || '[]')

  app.innerHTML = `<button id="out">Sign out</button>
    <h1>${esc(lesson.title)}</h1>
    ${lessonHeader(lesson)}
    ${lesson.content?.length ? `<h2>Learn</h2>
    ${lesson.content.map(b => contentBlock(b)).join('')}` : ''}
    ${readingsCard(lesson.readings)}
    <h2>Steps</h2>
    ${lesson.steps.map(s => stepCard(s, p[s.id])).join('')}
    ${(lesson.homework || []).length ? `<h2>Homework</h2>
    ${(lesson.homework || []).map(h => hwCard(h, p[h.id])).join('')}` : ''}
    <h2>Quiz</h2>
    ${lesson.quiz.map((q, i) => quizCard(q, i, picked[i])).join('')}
    <button id="grade">Check quiz</button> <span id="score"></span>`
}

for (const ev of ['input', 'change']) {
  app.addEventListener(ev, e => {
    const card = e.target.closest('[data-step]')
    if (card) card.dataset.dirty = '1'
  })
}

app.addEventListener('click', async e => {
  const t = e.target

  if (t.id === 'out') {
    await supabase.auth.signOut()
    signedIn = false
    lesson = null
    routeVersion++
    navigation.innerHTML = ''
    showLogin(app, afterLogin)
    return
  }

  if (t.id === 'grade') return gradeQuiz(app, lesson)
  if (!t.classList.contains('save')) return

  const card = t.closest('.card')
  const done = card.querySelector('input[type=checkbox]').checked

  try {
    await saveProgress(
      lesson.id,
      card.dataset.step,
      card.querySelector('textarea').value,
      done
    )
    card.classList.toggle('done', done)
    delete card.dataset.dirty
    card.querySelector('.status').textContent = 'Saved ✓'
  } catch (err) {
    card.querySelector('.status').textContent = 'Error: ' + err.message
  }
})

document.addEventListener('visibilitychange', () => {
  const route = getRoute()
  if (
    !document.hidden &&
    signedIn &&
    lesson &&
    (route?.name === 'lesson' || route?.name === 'courseLesson') &&
    !app.querySelector('[data-dirty]')
  ) {
    if (route.name === 'lesson') showLesson(route.id, ++routeVersion)
    else showLesson(route.file, ++routeVersion, f => loadCourseLesson(route.courseId, f))
  }
})

window.addEventListener('unhandledrejection', e => {
  app.innerHTML = `<div class="card">
    <p>Error: ${esc(e.reason?.message || String(e.reason))}</p>
    <button id="out">Sign out</button>
  </div>`
})

start()

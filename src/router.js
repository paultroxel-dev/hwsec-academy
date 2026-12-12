const simpleRoutes = new Set([
  'home',
  'appendix',
  'hardware',
  'glossary',
  'datasheets',
  'resources',
  'career',
  'logbook',
  'verify',
  'cheatsheet',
  'dashboard',
  'sops'
])

export function getRoute() {
  const hash = window.location.hash

  const simple = hash.match(/^#\/([a-z]+)$/)
  if (simple && simpleRoutes.has(simple[1])) {
    return { name: simple[1] }
  }

  const parameterized = hash.match(
    /^#\/(unit|lesson)\/([A-Za-z0-9_-]+)$/
  )
  if (parameterized) {
    return {
      name: parameterized[1],
      id: parameterized[2],
    }
  }

  const course = hash.match(
    /^#\/course\/([A-Za-z0-9_-]+)(?:\/([A-Za-z0-9_-]+))?$/
  )
  if (course) {
    return course[2]
      ? { name: 'courseLesson', courseId: course[1], file: course[2] }
      : { name: 'course', courseId: course[1] }
  } 
 
    return null
}

export function goHome() {
  window.location.hash = '#/home'
}

export function startRouter(onRoute) {
  function handleRoute() {
    const route = getRoute()

    if (!route) {
      goHome()
      return
    }

    onRoute(route)
  }

  window.addEventListener('hashchange', handleRoute)
  handleRoute()
}

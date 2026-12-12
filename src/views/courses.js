// Catalog + manifest loader for catalog-driven courses.
// Hardware security does NOT use this module; it stays on views/data.js.

const SAFE = /^[A-Za-z0-9_-]+$/
const valid = s => typeof s === 'string' && SAFE.test(s)

let catalogPromise
const manifestCache = new Map()
const lessonCache = new Map()

// Same rules as data.js: 404 or an HTML app shell means "not authored yet".
async function fetchJson(url) {
  const res = await fetch(url)
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Could not load ${url} (${res.status})`)
  const type = res.headers.get('content-type') || ''
  if (type.includes('text/html')) return null
  return res.json()
}

// Cache the in-flight promise; drop it on null or error so it can retry.
function cached(map, key, make) {
  if (!map.has(key)) {
    map.set(key, make().then(
      value => { if (value == null) map.delete(key); return value },
      error => { map.delete(key); throw error }
    ))
  }
  return map.get(key)
}

export function loadCourseCatalog() {
  if (!catalogPromise) {
    catalogPromise = fetchJson('/courses/index.json')
      .then(data => {
        if (!data || !Array.isArray(data.courses)) {
          throw new Error('courses/index.json must contain a courses array')
        }
        for (const c of data.courses) {
          if (!valid(c.id)) throw new Error(`Invalid course id: ${c.id}`)
        }
        const courses = [...data.courses].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        return { ...data, courses }
      })
      .catch(error => { catalogPromise = null; throw error })
  }
  return catalogPromise
}

export async function loadCourse(courseId) {
  const { courses } = await loadCourseCatalog()
  return courses.find(c => c.id === courseId) ?? null
}

export function loadManifest(courseId) {
  if (!valid(courseId)) return Promise.reject(new Error('Invalid course id'))
  return cached(manifestCache, courseId, async () => {
    const data = await fetchJson(`/courses/${courseId}/manifest.json`)
    if (!data) return null
    if (data.courseId !== courseId || !Array.isArray(data.lessons) || !data.lessons.every(valid)) {
      throw new Error(`Invalid manifest for ${courseId}`)
    }
    if (new Set(data.lessons).size !== data.lessons.length) {
      throw new Error(`Duplicate lesson in ${courseId} manifest`)
    }
    return data
  })
}

// Supabase lesson_id is the namespaced lesson.id, e.g. logic-design-les01.
export const lessonIdFor = (courseId, file) => `${courseId}-${file}`

export async function loadCourseLesson(courseId, file) {
  if (!valid(courseId) || !valid(file)) throw new Error('Invalid course or lesson')
  const manifest = await loadManifest(courseId)
  if (!manifest || !manifest.lessons.includes(file)) return null

  return cached(lessonCache, `${courseId}/${file}`, async () => {
    const data = await fetchJson(`/courses/${courseId}/lessons/${file}.json`)
    if (!data) return null
    const lesson = data.lesson
    if (!lesson || lesson.id !== lessonIdFor(courseId, file) ||
        !Array.isArray(lesson.steps) || !Array.isArray(lesson.quiz)) {
      throw new Error(`Invalid lesson file: ${courseId}/${file}`)
    }
    if (lesson.steps.some(s => s.id === 'quiz')) {
      throw new Error(`${courseId}/${file}: step id "quiz" is reserved`)
    }
    return lesson
  })
}

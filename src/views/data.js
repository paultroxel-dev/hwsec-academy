import { supabase } from '../api.js'

let unitsPromise
let indexPromise
const lessonCache = new Map()

const validId = id =>
  typeof id === 'string' && /^[A-Za-z0-9_-]+$/.test(id)

function validLessonFile(file) {
  if (typeof file !== 'string') return false

  const segments = file.split('/')
  if (segments[0] !== '' || segments[1] !== 'lessons') return false
  if (segments.length < 3) return false

  const path = segments.slice(2)
  if (path.some(part => !part || part === '.' || part === '..')) return false
  if (!path.every(part => /^[A-Za-z0-9_.-]+$/.test(part))) return false

  return path[path.length - 1].endsWith('.json')
}

export async function loadUnits() {
  if (!unitsPromise) {
    unitsPromise = (async () => {
      const response = await fetch('/data/units.json')
      if (!response.ok) {
        throw new Error(`Could not load units.json (${response.status})`)
      }

      const data = await response.json()
      if (!Array.isArray(data.units)) {
        throw new Error('units.json must contain a units array')
      }

      for (const unit of data.units) {
        if (!/^[A-Za-z0-9_-]+$/.test(String(unit.id))) {
          throw new Error('Invalid unit ID')
        }
        if (!Array.isArray(unit.lessons) || !unit.lessons.every(validId)) {
          throw new Error('Invalid lessons array in units.json')
        }
      }

      return data.units
    })().catch(error => {
      unitsPromise = null
      throw error
    })
  }

  return unitsPromise
}

export async function loadLessonIndex() {
  if (!indexPromise) {
    indexPromise = (async () => {
      const response = await fetch('/data/lessons.json')
      if (!response.ok) {
        throw new Error(`Could not load lessons.json (${response.status})`)
      }

      const data = await response.json()
      if (!Array.isArray(data.lessons)) {
        throw new Error('lessons.json must contain a lessons array')
      }

      const index = new Map()

      for (const entry of data.lessons) {
        if (!entry || !validId(entry.id) || !validLessonFile(entry.file)) {
          throw new Error('Invalid lesson ID or file in lessons.json')
        }
        if (index.has(entry.id)) {
          throw new Error(`Duplicate lesson ID: ${entry.id}`)
        }
        index.set(entry.id, entry.file)
      }

      return index
    })().catch(error => {
      indexPromise = null
      throw error
    })
  }

  return indexPromise
}

export async function loadLesson(id) {
  if (!validId(id)) throw new Error('Invalid lesson ID')

  const index = await loadLessonIndex()
  const file = index.get(id)
  if (!file) return null
  if (lessonCache.has(id)) return lessonCache.get(id)

  const request = (async () => {
    const response = await fetch(file)

    if (response.status === 404) return null
    if (!response.ok) {
      throw new Error(`Could not load lesson ${id} (${response.status})`)
    }

    // Vite or a host may return the HTML app shell for a missing file.
    const type = response.headers.get('content-type') || ''
    if (type.includes('text/html')) return null

    const data = await response.json()
    if (
      !data.lesson ||
      data.lesson.id !== id ||
      !Array.isArray(data.lesson.steps)
    ) {
      throw new Error(`Invalid lesson file: ${id}`)
    }

    return data.lesson
  })()

  lessonCache.set(id, request)

  try {
    const lesson = await request
    if (!lesson) lessonCache.delete(id)
    return lesson
  } catch (error) {
    lessonCache.delete(id)
    throw error
  }
}

async function loadAllProgress() {
  const rows = []
  const pageSize = 1000

  for (let start = 0; ; start += pageSize) {
    const { data, error } = await supabase
      .from('progress')
      .select('lesson_id, step_id, completed, updated_at')
      .order('lesson_id')
      .order('step_id')
      .range(start, start + pageSize - 1)

    if (error) throw error
    rows.push(...data)
    if (data.length < pageSize) return rows
  }
}

export async function loadSiteData() {
  const [units, rows] = await Promise.all([
    loadUnits(),
    loadAllProgress(),
  ])

  const ids = [...new Set(units.flatMap(unit => unit.lessons))]
  const lessons = new Map(
    await Promise.all(ids.map(async id => [id, await loadLesson(id)]))
  )

  const progress = new Map()
  for (const row of rows) {
    if (!progress.has(row.lesson_id)) {
      progress.set(row.lesson_id, new Map())
    }
    progress.get(row.lesson_id).set(row.step_id, row)
  }

  return { units, rows, lessons, progress }
}

export function lessonStatus(lesson, progress) {
  const rows = progress.get(lesson.id) || new Map()
  const completedSteps = lesson.steps.filter(
    step => rows.get(step.id)?.completed === true
  ).length

  return {
    completedSteps,
    started: completedSteps > 0,
    complete:
      completedSteps === lesson.steps.length &&
      rows.get('quiz')?.completed === true,
  }
}

function localDay(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

export function currentStreak(rows) {
  const days = new Set(
    rows.filter(row => row.completed && row.updated_at)
      .map(row => localDay(row.updated_at))
      .filter(Boolean)
  )

  const day = new Date()
  day.setHours(12, 0, 0, 0)

  if (!days.has(localDay(day))) day.setDate(day.getDate() - 1)

  let count = 0
  while (days.has(localDay(day))) {
    count++
    day.setDate(day.getDate() - 1)
  }
  return count
}

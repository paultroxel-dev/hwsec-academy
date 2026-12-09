import { supabase } from '../api.js'
import { loadLesson } from './data.js'

const validId = id => /^[A-Za-z0-9_-]+$/.test(String(id))

async function lessonIds() {
  const response = await fetch('/lessons/lessons.json')
  const type = response.headers.get('content-type') || ''

  if (response.status === 404 || (response.ok && type.includes('text/html'))) {
    return ['wk01_les01']
  }
  if (!response.ok) {
    throw new Error(`Lesson index: HTTP ${response.status}`)
  }

  const data = await response.json()
  const entries = Array.isArray(data) ? data : data.lessons
  if (!Array.isArray(entries)) {
    throw new Error('Unsupported lessons.json format')
  }

  const ids = entries.map(item => typeof item === 'string' ? item : item.id)
  if (!ids.every(validId)) throw new Error('Invalid lesson ID in index')
  return [...new Set(ids)]
}

export async function loadCatalog() {
  const ids = await lessonIds()
  const results = await Promise.all(
    ids.map(async id => ({ id, lesson: await loadLesson(id) }))
  )
  return results.filter(item => item.lesson)
}

export async function loadCatalogProgress() {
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
    if (data.length < pageSize) break
  }

  const progress = new Map()
  for (const row of rows) {
    if (!progress.has(row.lesson_id)) {
      progress.set(row.lesson_id, new Map())
    }
    progress.get(row.lesson_id).set(row.step_id, row)
  }

  return { rows, progress }
}

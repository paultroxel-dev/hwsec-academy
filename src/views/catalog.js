import { supabase } from '../api.js'
import { loadLesson, loadLessonIndex } from './data.js'

export async function loadCatalog() {
  const index = await loadLessonIndex()

  const results = await Promise.all(
    [...index.keys()].map(async id => ({
      id,
      lesson: await loadLesson(id),
    }))
  )

  // Indexed files that haven't been authored yet aren't counted.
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

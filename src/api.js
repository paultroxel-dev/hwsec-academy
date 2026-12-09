import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

export async function loadProgress(lessonId) {
  const { data, error } = await supabase
    .from('progress').select('*').eq('lesson_id', lessonId)
  if (error) throw error
  return Object.fromEntries(data.map(r => [r.step_id, r]))
}

export async function saveProgress(lessonId, stepId, answer, completed) {
  const { data: { session } } = await supabase.auth.getSession()
  const { error } = await supabase.from('progress').upsert({
    user_id: session.user.id, lesson_id: lessonId, step_id: stepId,
    answer, completed, updated_at: new Date().toISOString(),
  })
  if (error) throw error
}

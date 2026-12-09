import { saveProgress } from './api.js'

export async function gradeQuiz(app, lesson) {
  const picks = lesson.quiz.map((q, i) => {
    const r = app.querySelector(`input[name=q${i}]:checked`)
    return r ? Number(r.value) : null
  })
  const right = picks.filter((v, i) => v === lesson.quiz[i].answer_index).length
  const pass = right / lesson.quiz.length >= lesson.pass_threshold
  app.querySelectorAll('.expl').forEach(el => (el.hidden = false))
  app.querySelector('#score').textContent =
    `${right}/${lesson.quiz.length} ${pass ? 'Passed!' : 'Not yet, try again'}`
  await saveProgress(lesson.id, 'quiz', JSON.stringify(picks), pass)
}

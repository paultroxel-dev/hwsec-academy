export const esc = (s = '') => String(s).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

const list = (a = []) => `<ul>${(Array.isArray(a) ? a : []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`
const ytId = id => (/^[A-Za-z0-9_-]{11}$/.test(id || '') ? id : null)

const arrayOf = x => Array.isArray(x) ? x : []

// Dual-schema header. Legacy lessons (hwsec): estimated_sessions,
// objectives[], equipment[], session_plan as {title,estimated_minutes,activities}.
// Catalog lessons (physics-em, c-programming, differential-equations, ai-tools,
// python, linux-cli): est_minutes, equipment as prose string, session_plan as
// "Label: content" strings. Missing sections are simply omitted.
export function lessonHeader(l = {}) {
  const est = l.estimated_sessions != null
    ? `<p>${esc(l.estimated_sessions)} sessions, about ${esc(l.total_active_minutes)} active minutes</p>`
    : (l.est_minutes != null ? `<p>About ${esc(l.est_minutes)} minutes</p>` : '')

  const objectives = l.objectives != null
    ? `<h3>Objectives</h3>${list(l.objectives)}` : ''

  const equipment = Array.isArray(l.equipment)
    ? `<h3>Equipment needed</h3>${list(l.equipment)}`
    : (l.equipment ? `<h3>Equipment needed</h3><p class="prose">${esc(l.equipment)}</p>` : '')

  const notNeeded = l.equipment_not_needed_today != null
    ? `<details><summary>Not needed today</summary>${list(l.equipment_not_needed_today)}</details>`
    : ''

  const sessions = arrayOf(l.session_plan).map(item =>
    typeof item === 'string'
      ? `<li>${esc(item)}</li>`
      : `<li><strong>${esc(item.title)}</strong> (${esc(item.estimated_minutes)} min): ${esc((item.activities || []).join(', '))}</li>`
  ).join('')

  const sessionBlock = sessions ? `<h3>Sessions</h3><ol>${sessions}</ol>` : ''

  return `<div class="card">
  ${est}
  ${objectives}
  ${equipment}
  ${notNeeded}
  ${sessionBlock}
</div>`
}

// Dual-schema content blocks. Legacy: title/body/url. Catalog: heading/text/src.
export function contentBlock(b) {
  if (b.type === 'video') {
    const id = ytId(b.video_id)
    if (!id) return `<div class="card"><p>Video unavailable: invalid video ID.</p></div>`
    return `<div class="card"><h3>${esc(b.title)}</h3>
  <div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${id}"
    title="${esc(b.title)}" loading="lazy" allowfullscreen
    allow="encrypted-media; picture-in-picture"
    referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
  <p><a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener noreferrer">Open on YouTube</a></p></div>`
  }
  if (b.type === 'image') {
    const url = b.url || b.src
    const title = b.title || b.heading || b.caption || 'Image'
    const http = /^https:\/\/[^\s"']+\.(gif|jpe?g|png|webp|svg)$/i.test(url || '')
    const local = /^\/[A-Za-z0-9_\-./]+\.(gif|jpe?g|png|webp|svg)$/i.test(url || '')
    if (!http && !local) return `<div class="card"><p>Image unavailable: invalid image URL.</p></div>`
    return `<div class="card"><h3>${esc(title)}</h3>
  <img src="${esc(url)}" alt="${esc(b.alt || title)}" loading="lazy" style="max-width:100%">
  ${b.caption ? `<p class="prose">${esc(b.caption)}</p>` : ''}</div>`
  }
  if (b.type === 'list') {
    const heading = b.title || b.heading
    return `<div class="card">${heading ? `<h3>${esc(heading)}</h3>` : ''}${list(b.items)}</div>`
  }
  if (b.type === 'links') {
    const heading = b.title || b.heading
    const items = arrayOf(b.items).map(i => {
      if (typeof i === 'string') return `<li>${esc(i)}</li>`
      if (!i || !/^https:\/\//.test(i.url || '')) return ''
      return `<li><a href="${esc(i.url)}" target="_blank" rel="noopener noreferrer">${esc(i.label)}</a>${i.note ? ` — ${esc(i.note)}` : ''}</li>`
    }).join('')
    return `<div class="card">${heading ? `<h3>${esc(heading)}</h3>` : ''}<ul>${items}</ul></div>`
  }
  const heading = b.title ?? b.heading
  const body = b.text ?? b.body
  return `<div class="card">${heading ? `<h3>${esc(heading)}</h3>` : ''}<p class="prose">${esc(body)}</p></div>`
}

export function readingsCard(rs = []) {
  if (!rs.length) return ''
  return `<div class="card"><h3>Assigned readings</h3><ul>${rs.map(r => {
    const name = /^https:\/\//.test(r.url || '')
      ? `<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.source)}</a>`
      : esc(r.source)
    return `<li><strong>${name}</strong>: ${esc(r.sections)}<br><em>${esc(r.note)}</em></li>`
  }).join('')}</ul></div>`
}

// Dual-schema step card.
//   1. steps with a body[] array -> catalog-schema teaching steps
//   2. steps with an id -> legacy schema (hwsec path), output unchanged
//   3. everything else -> catalog-schema drills (hint/solution/details)
export function stepCard(s, p = {}) {
  if (Array.isArray(s.body)) {
    const checkpoint = typeof s.checkpoint === 'string'
      ? s.checkpoint
      : ((s.checkpoint && s.checkpoint.question) || '')
    const blocks = s.body.map(contentBlock).join('')
    const hint = s.hint ? `<details><summary>Hint</summary><p class="prose">${esc(s.hint)}</p></details>` : ''
    const solution = s.solution ? `<details><summary>Solution</summary><p class="prose">${esc(s.solution)}</p></details>` : ''
    const details = s.details ? `<details><summary>Details / worked example</summary><p class="prose">${esc(s.details)}</p></details>` : ''
    return `<div class="card ${p.completed ? 'done' : ''}" data-step="${esc(String(s.step))}">
  <h3>Step ${esc(s.step)} — ${esc(s.title)} <small>(${esc(s.duration_minutes)} min)</small></h3>
  ${blocks}
  ${checkpoint ? `<p><strong>Checkpoint:</strong> ${esc(checkpoint)}</p>` : ''}
  <textarea rows="2" placeholder="Your answer / notes">${esc(p.answer || '')}</textarea>
  ${hint}${solution}${details}
  <label class="opt"><input type="checkbox" ${p.completed ? 'checked' : ''}> Done</label>
  <button class="save">Save</button> <span class="status"></span>
</div>`
  }

  if (s.id !== undefined) {
    return `<div class="card ${p.completed ? 'done' : ''}" data-step="${esc(s.id)}">
  <h3>${esc(s.title)} <small>(${esc(s.duration_minutes)} min)</small></h3>
  <p>${esc(s.instruction)}</p>
  <p><em>Expected:</em> ${esc(s.expected_outcome)}</p>
  ${s.checkpoint ? `<p><strong>Checkpoint:</strong> ${esc(s.checkpoint.question)}</p>` : ''}
  <textarea rows="2" placeholder="Your answer / notes">${esc(p.answer || '')}</textarea>
  <details><summary>Hints</summary>${(s.hints || []).map(h => `<p>${esc(h)}</p>`).join('')}</details>
  <details><summary>Solution</summary><p>${esc(s.solution)}</p></details>
  <label class="opt"><input type="checkbox" ${p.completed ? 'checked' : ''}> Done</label>
  <button class="save">Save</button> <span class="status"></span>
</div>`
  }

  const checkpoint = typeof s.checkpoint === 'string'
    ? s.checkpoint
    : ((s.checkpoint && s.checkpoint.question) || '')
  const hint = s.hint ? `<details><summary>Hint</summary><p class="prose">${esc(s.hint)}</p></details>` : ''
  const solution = s.solution ? `<details><summary>Solution</summary><p class="prose">${esc(s.solution)}</p></details>` : ''
  const details = s.details ? `<details><summary>Details / worked example</summary><p class="prose">${esc(s.details)}</p></details>` : ''
  return `<div class="card ${p.completed ? 'done' : ''}" data-step="${esc(String(s.step))}">
  <h3>Drill ${esc(s.step)} — ${esc(s.title)} <small>(${esc(s.duration_minutes)} min)</small></h3>
  ${checkpoint ? `<p><strong>Checkpoint:</strong> ${esc(checkpoint)}</p>` : ''}
  <textarea rows="2" placeholder="Your answer / notes">${esc(p.answer || '')}</textarea>
  ${hint}${solution}${details}
  <label class="opt"><input type="checkbox" ${p.completed ? 'checked' : ''}> Done</label>
  <button class="save">Save</button> <span class="status"></span>
</div>`
}

export function hwCard(h, p = {}) {
  return `<div class="card ${p.completed ? 'done' : ''}" data-step="${esc(h.id)}">
  <h3>${esc(h.title)} <small>(about ${esc(h.est_minutes)} min)</small></h3>
  <p>${esc(h.instructions)}</p>
  <textarea rows="4" placeholder="Your work / notes">${esc(p.answer || '')}</textarea>
  <label class="opt"><input type="checkbox" ${p.completed ? 'checked' : ''}> Done</label>
  <button class="save">Save</button> <span class="status"></span>
</div>`
}

export function quizCard(q, i, picked) {
  return `<div class="card"><p><strong>Q${i + 1}.</strong> ${esc(q.q)}</p>
  ${q.options.map((o, j) => `<label class="opt"><input type="radio" name="q${i}" value="${j}" ${picked === j ? 'checked' : ''}> ${esc(o)}</label>`).join('')}
  <p class="expl" hidden><em>${esc(q.explanation)}</em></p></div>`
}

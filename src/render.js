export const esc = (s = '') => String(s).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

const list = (a = []) => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`
const ytId = id => (/^[A-Za-z0-9_-]{11}$/.test(id || '') ? id : null)

export function lessonHeader(l) {
  return `<div class="card">
  <p>${esc(l.estimated_sessions)} sessions, about ${esc(l.total_active_minutes)} active minutes</p>
  <h3>Objectives</h3>${list(l.objectives)}
  <h3>Equipment needed</h3>${list(l.equipment)}
  <details><summary>Not needed today</summary>${list(l.equipment_not_needed_today)}</details>
  <h3>Sessions</h3>
  <ol>${(l.session_plan || []).map(s =>
    `<li><strong>${esc(s.title)}</strong> (${esc(s.estimated_minutes)} min): ${esc((s.activities || []).join(', '))}</li>`).join('')}</ol>
</div>`
}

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
    const http = /^https:\/\/[^\s"']+\.(gif|jpe?g|png|webp|svg)$/i.test(b.url || '')
    const local = /^\/[A-Za-z0-9_\-./]+\.(gif|jpe?g|png|webp|svg)$/i.test(b.url || '')
    if (!http && !local) return `<div class="card"><p>Image unavailable: invalid image URL.</p></div>`
    return `<div class="card"><h3>${esc(b.title)}</h3>
  <img src="${esc(b.url)}" alt="${esc(b.alt || b.title)}" loading="lazy" style="max-width:100%">
  ${b.caption ? `<p class="prose">${esc(b.caption)}</p>` : ''}</div>`
  }

  if (b.type === 'list') {
    return `<div class="card"><h3>${esc(b.title)}</h3>${list(b.items)}</div>`
  }

  if (b.type === 'links') {
    const items = (b.items || []).filter(i => i && /^https:\/\//.test(i.url || ''))
    return `<div class="card"><h3>${esc(b.title)}</h3><ul>${items.map(i =>
      `<li><a href="${esc(i.url)}" target="_blank" rel="noopener noreferrer">${esc(i.label)}</a>${i.note ? ` — ${esc(i.note)}` : ''}</li>`
    ).join('')}</ul></div>`
  }
  return `<div class="card"><h3>${esc(b.title)}</h3><p class="prose">${esc(b.body)}</p></div>`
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

export function stepCard(s, p = {}) {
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

import { esc } from '../render.js'
import { loadCourseCatalog } from './courses.js'

function safeExternalUrl(value) {
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

function lessonLinks(ids) {
  if (!Array.isArray(ids)) return 'None listed'

  const links = ids
    .filter(id => /^[A-Za-z0-9_-]+$/.test(String(id)))
    .map(id => id.startsWith('logic-design-')
      ? `<a href="#/course/logic-design/${encodeURIComponent(id.split('-').pop())}">${esc(id)}</a>`
      : `<a href="#/lesson/${encodeURIComponent(id)}">${esc(id)}</a>`
    )

  return links.join(', ') || 'None listed'
}

function videoBlocks(videos) {
  if (!Array.isArray(videos) || !videos.length) return ''
  return videos.map(video => {
    const id = String(video.video_id || '')
    if (!/^[A-Za-z0-9_-]+$/.test(id)) return ''
    return `<div style="margin:.6rem 0">
      <p><strong>${esc(video.title || 'Video')}</strong></p>
      <iframe width="100%" height="220"
        src="https://www.youtube-nocookie.com/embed/${esc(id)}"
        title="${esc(video.title || 'Video')}"
        frameborder="0" allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"></iframe>
    </div>`
  }).filter(Boolean).join('')
}

function resourceLinks(resources) {
  if (!Array.isArray(resources) || !resources.length) {
    return '<p>No resources listed.</p>'
  }

  const items = resources.map(resource => {
    const tag = resource.citation_type
      ? `<span style="background:#315b83;padding:.1rem .4rem;border-radius:4px;font-size:.78em;margin-right:.45rem">${esc(resource.citation_type)}</span>`
      : ''
    const url = safeExternalUrl(resource.url)
    return `<li>${tag}${url
      ? `<a href="${esc(url)}" target="_blank"
          rel="noopener noreferrer">${esc(resource.label)}</a>`
      : esc(resource.label)}</li>`
  })

  return items.length ? `<ul>${items.join('')}</ul>` : '<p>No resources listed.</p>'
}

export async function appendixView() {
  const response = await fetch('/data/appendix.json')
  if (!response.ok) throw new Error(`Appendix: HTTP ${response.status}`)

  const data = await response.json()
  if (!Array.isArray(data.entries)) {
    throw new Error('Invalid appendix entries')
  }

  const catalog = await loadCourseCatalog().catch(() => null)
  if (catalog) {
    const perCourse = await Promise.all(catalog.courses
      .filter(c => c.id !== 'hardware-security')
      .map(async c => {
        try {
          const res = await fetch(`/courses/${c.id}/appendix.json`)
          if (res.status === 404) return null
          if (!res.ok) return null
          const type = res.headers.get('content-type') || ''
          if (type.includes('text/html')) return null
          const cd = await res.json()
          return Array.isArray(cd.entries) ? cd.entries : null
        } catch { return null }
      }))
    for (const entries of perCourse) {
      if (entries) data.entries = [...data.entries, ...entries]
    }
  }

  const groups = [
    ['drill', 'Drills'],
    ['challenge', 'Challenges'],
    ['case_study', 'Case studies'],
  ]

  const sections = groups.map(([type, heading]) => {
    const cards = data.entries
      .map((entry, index) => ({ entry, index }))
      .filter(item => item.entry.type === type)
      .map(({ entry, index }) => {
        const equipment = Array.isArray(entry.equipment)
          ? entry.equipment : []
        const hints = Array.isArray(entry.hints) ? entry.hints : []

        const statusBadge = entry.hardware_status
          ? `<span style="background:${entry.hardware_status === 'in_hand' ? '#2e6b34' : '#806000'};padding:.15rem .45rem;border-radius:4px;font-size:.78em;margin-left:.5rem">${entry.hardware_status === 'in_hand' ? 'IN HAND' : 'WAITING'}</span>`
          : ''

        const steps = Array.isArray(entry.beginner_steps) && entry.beginner_steps.length
          ? `<h3>Steps</h3><ol style="margin:.4rem 0 .8rem 1.2rem">${entry.beginner_steps
              .map(step => `<li>${esc(step)}</li>`).join('')}</ol>`
          : ''

        return `<details class="card">
          <summary><strong>${esc(entry.title)}</strong>
            — ${esc(entry.est_minutes)} min${statusBadge}</summary>
          <p><strong>Skills reinforced:</strong>
            ${lessonLinks(entry.skills_reinforced)}</p>
          <p><strong>Equipment:</strong>
            ${equipment.map(esc).join(', ') || 'None listed'}</p>
          <p>${esc(entry.instructions)}</p>
          ${steps}
          ${videoBlocks(entry.videos)}
          <h3>Resources</h3>
          ${resourceLinks(entry.resources)}
          <div data-hint-card="${index}">
            <div class="revealed-hints"></div>
            <button type="button" class="reveal-hint"
              ${hints.length ? '' : 'disabled'}>
              ${hints.length ? 'Reveal hint' : 'No more hints'}
            </button>
          </div>
        </details>`
      }).join('')

    return `<section><h2>${heading}</h2>
      ${cards || '<p>No entries yet.</p>'}</section>`
  }).join('')

  return {
    html: `<h1>Appendix</h1>
      ${data._placeholder ? '<p>Sample content — awaiting replacement.</p>' : ''}
      ${data.page_intro ? `<p>${esc(data.page_intro)}</p>` : ''}
      ${data.citation_note ? `<p style="font-size:.9em;opacity:.8">${esc(data.citation_note)}</p>` : ''}
      ${sections}`,

    mount(app) {
      app.querySelectorAll('[data-hint-card]').forEach(card => {
        const index = Number(card.dataset.hintCard)
        const hints = Array.isArray(data.entries[index].hints)
          ? data.entries[index].hints : []
        const button = card.querySelector('.reveal-hint')
        const output = card.querySelector('.revealed-hints')
        let revealed = 0

        if (!button) return

        button.addEventListener('click', () => {
          if (revealed >= hints.length) return
          const paragraph = document.createElement('p')
          paragraph.textContent = `Hint ${revealed + 1}: ${hints[revealed]}`
          output.appendChild(paragraph)
          revealed++

          if (revealed === hints.length) {
            button.textContent = 'No more hints'
            button.disabled = true
          }
        })
      })
    },
  }
}

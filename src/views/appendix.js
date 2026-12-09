import { esc } from '../render.js'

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
    .map(id =>
      `<a href="#/lesson/${encodeURIComponent(id)}">${esc(id)}</a>`
    )

  return links.join(', ') || 'None listed'
}

function resourceLinks(resources) {
  if (!Array.isArray(resources)) return '<p>No resources listed.</p>'

  const links = resources.map(resource => {
    const url = safeExternalUrl(resource.url)
    if (!url) return ''
    return `<li><a href="${esc(url)}" target="_blank"
      rel="noopener noreferrer">${esc(resource.label)}</a></li>`
  }).filter(Boolean)

  return links.length
    ? `<ul>${links.join('')}</ul>`
    : '<p>No valid resources listed.</p>'
}

export async function appendixView() {
  const response = await fetch('/data/appendix.json')
  if (!response.ok) throw new Error(`Appendix: HTTP ${response.status}`)

  const data = await response.json()
  if (!Array.isArray(data.entries)) {
    throw new Error('Invalid appendix entries')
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

        return `<details class="card">
          <summary><strong>${esc(entry.title)}</strong>
            — ${esc(entry.est_minutes)} min</summary>
          <p><strong>Skills reinforced:</strong>
            ${lessonLinks(entry.skills_reinforced)}</p>
          <p><strong>Equipment:</strong>
            ${equipment.map(esc).join(', ') || 'None listed'}</p>
          <p>${esc(entry.instructions)}</p>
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
      ${sections}`,

    mount(app) {
      app.querySelectorAll('[data-hint-card]').forEach(card => {
        const index = Number(card.dataset.hintCard)
        const hints = Array.isArray(data.entries[index].hints)
          ? data.entries[index].hints : []
        const button = card.querySelector('.reveal-hint')
        const output = card.querySelector('.revealed-hints')
        let revealed = 0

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

import { esc } from '../render.js'
import { loadUnits } from './data.js'
import { loadCourseCatalog } from './courses.js'

function linkOrLabel(label, url) {
  if (!url) return esc(label)
  if (url.startsWith('#')) {
    return `<a href="${esc(url)}">${esc(label)}</a>`
  }
  try {
    const parsed = new URL(url)
    if (!['https:', 'http:'].includes(parsed.protocol)) return esc(label)
    return `<a href="${esc(parsed.href)}" target="_blank"
      rel="noopener noreferrer">${esc(label)}</a>`
  } catch {
    return esc(label)
  }
}

export async function glossaryView() {
  const [response, units, catalog] = await Promise.all([
    fetch('/data/glossary.json'),
    loadUnits(),
    loadCourseCatalog().catch(() => null),
  ])
  if (!response.ok) throw new Error(`Glossary: HTTP ${response.status}`)

  const data = await response.json()
  if (!Array.isArray(data.terms)) throw new Error('Invalid glossary terms')

  if (catalog) {
    const extras = await Promise.all(catalog.courses
      .filter(c => c.id !== 'hardware-security')
      .map(async c => {
        try {
          const res = await fetch(`/courses/${c.id}/glossary.json`)
          if (res.status === 404) return null
          if (!res.ok) return null
          const type = res.headers.get('content-type') || ''
          if (type.includes('text/html')) return null
          return await res.json()
        } catch { return null }
      }))
    for (const gd of extras) {
      if (gd && Array.isArray(gd.terms)) {
        for (const t of gd.terms) {
          if (t && t.term && !data.terms.some(x => x.term === t.term)) {
            data.terms.push(t)
          }
        }
      }
    }
  }

  data.terms.sort((a, b) => a.term.localeCompare(b.term))

  function cards(query) {
    const search = query.trim().toLowerCase()
    const matches = data.terms.filter(item =>
      `${item.term || ''} ${item.definition || ''}`.toLowerCase().includes(search)
    )

    if (!matches.length) return '<p>No terms match your search.</p>'

    return matches.map(item => {
      const related = Array.isArray(item.related_lessons)
        ? item.related_lessons : []
      const validIds = related.filter(id => /^[A-Za-z0-9_-]+$/.test(id))
      const links = validIds.map(id =>
        `<a href="#/lesson/${encodeURIComponent(id)}">${esc(id)}</a>`
      ).join(', ')
      const unitNames = units
        .filter(unit => unit.lessons.some(id => related.includes(id)))
        .map(unit => esc(unit.title)).join(', ')

      const image = item.image
        ? `<figure style="margin:.6rem 0">
             <img src="/images/glossary/${encodeURIComponent(item.image)}"
               alt="${esc(item.image_caption || item.term)}"
               style="max-width:100%;height:auto;border-radius:6px"
               onerror="this.parentNode.style.display='none'">
             ${item.image_caption
               ? `<figcaption style="font-size:.85em;opacity:.75">${esc(item.image_caption)}</figcaption>`
               : ''}
           </figure>`
        : ''

      const further = Array.isArray(item.further_reading) && item.further_reading.length
        ? `<p><strong>Further reading:</strong></p>
           <ul style="margin-top:.3rem">${item.further_reading
             .map(r => `<li>${linkOrLabel(r.label, r.url)}</li>`)
             .join('')}</ul>`
        : ''

      return `<div class="card">
        <h2>${esc(item.term)}</h2>
        ${image}
        <p>${esc(item.definition)}</p>
        <p>Related lessons: ${links || 'None listed'}</p>
        <p>Units: ${unitNames || 'None listed'}</p>
        ${further}
      </div>`
    }).join('')
  }

  return {
    html: `<h1>Glossary</h1>
      ${data._placeholder ? '<p>Sample content — awaiting replacement.</p>' : ''}
      <label for="glossary-search">Search terms</label>
      <input id="glossary-search" type="search" autocomplete="off">
      <div id="glossary-results">${cards('')}</div>`,
    mount(app) {
      const input = app.querySelector('#glossary-search')
      const results = app.querySelector('#glossary-results')
      input.addEventListener('input', () => {
        results.innerHTML = cards(input.value)
      })
    },
  }
}

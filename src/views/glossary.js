import { esc } from '../render.js'
import { loadUnits } from './data.js'

export async function glossaryView() {
  const [response, units] = await Promise.all([
    fetch('/data/glossary.json'),
    loadUnits(),
  ])
  if (!response.ok) throw new Error(`Glossary: HTTP ${response.status}`)

  const data = await response.json()
  if (!Array.isArray(data.terms)) throw new Error('Invalid glossary terms')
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

      return `<div class="card">
        <h2>${esc(item.term)}</h2>
        <p>${esc(item.definition)}</p>
        <p>Related lessons: ${links || 'None listed'}</p>
        <p>Units: ${unitNames || 'None listed'}</p>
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

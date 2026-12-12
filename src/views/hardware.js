import { esc } from '../render.js'
import { loadCourseCatalog } from './courses.js'

export async function hardwareView() {
  const response = await fetch('/data/hardware.json')
  if (!response.ok) throw new Error(`Hardware: HTTP ${response.status}`)

  const data = await response.json()
  const owned = Array.isArray(data.owned) ? data.owned : []
  const suggested = Array.isArray(data.suggested) ? data.suggested : []

  let courseTitles = {}
  try {
    const cat = await loadCourseCatalog()
    courseTitles = Object.fromEntries(cat.courses.map(c => [c.id, c.title]))
  } catch {}

  const cards = owned.map(item => {
    const units = Array.isArray(item.used_in_units)
      ? item.used_in_units : []

    const links = units
      .filter(id => /^[A-Za-z0-9_-]+$/.test(String(id)))
      .map(id => `<a href="#/unit/${encodeURIComponent(id)}">Unit ${esc(id)}</a>`)
      .join(', ')

    const courseRefs = Array.isArray(item.used_in_courses) ? item.used_in_courses : []
    const courseLinks = courseRefs
      .filter(id => /^[A-Za-z0-9_-]+$/.test(String(id)))
      .map(id => `<a href="#/course/${encodeURIComponent(id)}">${esc(courseTitles[id] || id)}</a>`)
      .join(', ')

    const shipping = item.status === 'shipping'
    const badge = shipping
      ? `<span style="background:#806000;padding:.15rem .45rem;border-radius:4px;font-size:.8em">ON ORDER</span>`
      : `<span style="background:#2e6b34;padding:.15rem .45rem;border-radius:4px;font-size:.8em">IN HAND</span>`
    const dim = shipping ? ' style="opacity:.6"' : ''

    const image = item.image_path
      ? `<img src="/images/hardware/${encodeURIComponent(item.image_path)}"
          alt="${esc(item.name)}"
          style="max-width:100%;height:auto;border-radius:6px;margin-bottom:.5rem"
          onerror="this.style.display='none'">`
      : ''

    return `<div class="card"${dim}>
      ${image}
      <h3>${esc(item.name)} ${badge}</h3>
      <p><strong>Category:</strong> ${esc(item.category)}</p>
      <p>${esc(item.notes)}</p>
      <p>Used in: ${[links, courseLinks].filter(Boolean).join(', ') || 'No units listed'}</p>
    </div>`
  }).join('')

  const colors = {
    get_now: '#a83232',
    nice_to_have: '#806000',
    someday: '#315b83',
  }

  const rows = suggested.map(item => {
    const priority = item.priority || 'Not specified'
    const color = colors[priority] || '#555'

    return `<tr>
      <td>${esc(item.name)}</td>
      <td>${esc(item.category)}</td>
      <td>${esc(item.fills_gap)}</td>
      <td><span style="background:${color}; padding:.2rem .4rem;
        border-radius:4px">${esc(priority)}</span></td>
    </tr>`
  }).join('')

  return {
    html: `<h1>Hardware</h1>
      ${data._placeholder ? '<p>Sample content — awaiting replacement.</p>' : ''}
      <h2>Owned</h2>
      ${cards || '<p>No owned equipment listed.</p>'}
      <h2>Suggested</h2>
      ${rows ? `<div style="overflow-x:auto"><table>
        <thead><tr><th>Name</th><th>Category</th><th>Gap</th><th>Priority</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>` : '<p>No suggested equipment listed.</p>'}`,
  }
}

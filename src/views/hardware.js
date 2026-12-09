import { esc } from '../render.js'

export async function hardwareView() {
  const response = await fetch('/data/hardware.json')
  if (!response.ok) throw new Error(`Hardware: HTTP ${response.status}`)

  const data = await response.json()
  const owned = Array.isArray(data.owned) ? data.owned : []
  const suggested = Array.isArray(data.suggested) ? data.suggested : []

  const cards = owned.map(item => {
    const units = Array.isArray(item.used_in_units)
      ? item.used_in_units : []

    const links = units
      .filter(id => /^[A-Za-z0-9_-]+$/.test(String(id)))
      .map(id => `<a href="#/unit/${encodeURIComponent(id)}">Unit ${esc(id)}</a>`)
      .join(', ')

    return `<div class="card">
      <h3>${esc(item.name)}</h3>
      <p><strong>Category:</strong> ${esc(item.category)}</p>
      <p>${esc(item.notes)}</p>
      <p>Used in: ${links || 'No units listed'}</p>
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

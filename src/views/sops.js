import { esc } from '../render.js'

function sopCard(sop) {
  const warnings = (sop.warnings || [])
    .map(w => `<li>${esc(w)}</li>`).join('')
  const steps = (sop.steps || [])
    .map(st => `<li>${esc(st)}</li>`).join('')
  const refs = (sop.references || [])
    .map(r => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.label)}</a></li>`)
    .join('')

  return `
    <div class="card sop-card" data-sop-id="${esc(sop.id)}">
      <div class="sop-header">
        <span class="sop-category">${esc(sop.category)}</span>
        <span class="sop-est">${esc(sop.est_minutes)} min</span>
      </div>
      <h3>${esc(sop.title)}</h3>
      <p class="sop-purpose">${esc(sop.purpose)}</p>
      ${warnings ? `<div class="sop-warnings"><strong>Warnings</strong><ul>${warnings}</ul></div>` : ''}
      <div class="sop-steps"><strong>Steps</strong><ol>${steps}</ol></div>
      ${refs ? `<div class="sop-references"><strong>References</strong><ul>${refs}</ul></div>` : ''}
    </div>`
}

export async function sopsView() {
  let data
  try {
    const res = await fetch('/data/sops.json')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    data = await res.json()
  } catch (e) {
    return {
      html: `<h1>Standardized Processes</h1>
        <div class="card">
          <p>Could not load the SOPs content: ${esc(e.message)}</p>
          <p>Expected location: <code>public/data/sops.json</code></p>
        </div>`
    }
  }

  const sops = data.sops || []
  if (!sops.length) {
    return { html: `<h1>Standardized Processes</h1><div class="card"><p>No SOPs authored yet.</p></div>` }
  }

  const groups = []
  const byCategory = {}
  for (const sop of sops) {
    const cat = sop.category || 'General'
    if (!byCategory[cat]) {
      byCategory[cat] = []
      groups.push(cat)
    }
    byCategory[cat].push(sop)
  }

  const html = `
    <h1>Standardized Processes</h1>
    <p class="sop-intro">${esc(data.page_intro || '')}</p>
    ${groups.map(cat => `
      <section class="sop-group">
        <h2>${esc(cat)}</h2>
        ${byCategory[cat].map(sopCard).join('')}
      </section>`).join('')}`

  return { html }
}

import { esc } from '../render.js'

function safeUrl(value) {
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

export async function datasheetsView() {
  const response = await fetch('/data/datasheets.json')
  if (!response.ok) throw new Error(`Datasheets: HTTP ${response.status}`)

  const data = await response.json()
  if (!Array.isArray(data.parts)) throw new Error('Invalid datasheets parts')

  const rows = data.parts.map(item => {
    const url = item.official_url ? safeUrl(item.official_url) : null
    const search = 'https://duckduckgo.com/?q=' +
      encodeURIComponent(`${item.part || ''} datasheet`)

    const link = url
      ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Official link</a>`
      : `${esc(item.note || 'VERIFY official link')}<br>
         <a href="${esc(search)}" target="_blank" rel="noopener noreferrer">Search DuckDuckGo</a>`

    return `<tr>
      <td>${esc(item.part)}</td>
      <td>${esc(item.vendor)}</td>
      <td>${esc(item.type)}</td>
      <td>${link}</td>
    </tr>`
  }).join('')

  return {
    html: `<h1>Datasheets</h1>
      ${data._placeholder ? '<p>Sample content — awaiting replacement.</p>' : ''}
      ${rows ? `<div style="overflow-x:auto"><table>
        <thead><tr><th>Part</th><th>Vendor</th><th>Type</th><th>Link</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>` : '<p>No parts listed.</p>'}`,
  }
}

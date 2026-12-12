import { esc } from '../render.js'
import { loadCourseCatalog } from './courses.js'

function safeUrl(value) {
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

export async function resourcesView() {
  let data

  try {
    const response = await fetch('/data/resources.json')
    if (!response.ok) throw new Error('Resources unavailable')
    data = await response.json()

    const catalog = await loadCourseCatalog().catch(() => null)
    if (catalog && Array.isArray(data.sections)) {
      const perCourse = await Promise.all(catalog.courses
        .filter(c => c.id !== 'hardware-security')
        .map(async c => {
          try {
            const res = await fetch(`/courses/${c.id}/resources.json`)
            if (res.status === 404) return null
            if (!res.ok) return null
            const type = res.headers.get('content-type') || ''
            if (type.includes('text/html')) return null
            return await res.json()
          } catch { return null }
        }))
      for (const rd of perCourse) {
        if (rd && Array.isArray(rd.sections)) {
          data.sections = [...data.sections, ...rd.sections]
        }
      }
    }
  } catch {
    return {
      html: '<h1>Resources</h1><p>Resources list coming soon — content not yet authored.</p>',
    }
  }

  const sections = Array.isArray(data.sections) ? data.sections : []

  const content = sections.map(section => {
    const items = Array.isArray(section.items) ? section.items : []

    const links = items.map(item => {
      const url = safeUrl(item.url)
      if (!url) return ''
      return `<li><a href="${esc(url)}" target="_blank"
        rel="noopener noreferrer">${esc(item.label)}</a></li>`
    }).filter(Boolean).join('')

    return `<section>
      <h2>${esc(section.name)}</h2>
      ${links ? `<ul>${links}</ul>` : '<p>No resources listed.</p>'}
    </section>`
  }).join('')

  return {
    html: `<h1>Resources</h1>
      ${content || '<p>Resources list coming soon — content not yet authored.</p>'}`,
  }
}

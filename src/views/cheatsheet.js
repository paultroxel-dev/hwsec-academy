import { esc } from '../render.js'

export async function cheatsheetView() {
  let data

  try {
    const response = await fetch('/data/cheatsheet.json')
    if (!response.ok) throw new Error('Cheat sheet unavailable')
    data = await response.json()
  } catch {
    return {
      html: '<h1>Cheat sheet</h1><p>Content not yet authored.</p>',
    }
  }

  const sections = Array.isArray(data.sections) ? data.sections : []

  const content = sections.map(section => {
    const commands = Array.isArray(section.commands)
      ? section.commands : []

    const lines = commands.map(item => {
      const comment = item.comment ? `  # ${item.comment}` : ''
      return esc(`${item.cmd || ''}${comment}`)
    }).join('\n')

    return `<section>
      <h2>${esc(section.name)}</h2>
      ${commands.length
        ? `<pre style="white-space:pre-wrap; overflow-wrap:anywhere"><code>${lines}</code></pre>`
        : '<p>No commands listed.</p>'}
    </section>`
  }).join('')

  return {
    html: `<h1>Cheat sheet</h1>
      ${content || '<p>Content not yet authored.</p>'}`,
  }
}

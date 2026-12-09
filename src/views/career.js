import { esc } from '../render.js'

export async function careerView() {
  let data

  try {
    const response = await fetch('/data/career.json')
    if (!response.ok) throw new Error('Career content unavailable')
    data = await response.json()
  } catch {
    return {
      html: '<h1>Career</h1><p>Career content coming soon — content not yet authored.</p>',
    }
  }

  const templates = Array.isArray(data.templates) ? data.templates : []
  const tips = Array.isArray(data.resume_tips) ? data.resume_tips : []

  const cards = templates.map((template, index) => `
    <div class="card">
      <h3>${esc(template.title)}</h3>
      <pre style="white-space:pre-wrap; overflow-wrap:anywhere"><code>${esc(template.markdown)}</code></pre>
      <button type="button" data-copy-template="${index}">Copy</button>
      <span class="status" aria-live="polite"></span>
    </div>`).join('')

  const tipList = tips.map(tip => `<li>${esc(tip)}</li>`).join('')

  return {
    html: `<h1>Career</h1>
      <h2>Portfolio templates</h2>
      ${cards || '<p>No templates listed yet.</p>'}
      <h2>Resume tips</h2>
      ${tipList ? `<ul>${tipList}</ul>` : '<p>No tips listed yet.</p>'}`,

    mount(app) {
      app.querySelectorAll('[data-copy-template]').forEach(button => {
        button.addEventListener('click', async () => {
          const index = Number(button.dataset.copyTemplate)
          const status = button.parentElement.querySelector('.status')

          try {
            await navigator.clipboard.writeText(
              String(templates[index].markdown || '')
            )
            status.textContent = 'Copied!'
          } catch {
            status.textContent = 'Copy failed. Select and copy the text above.'
          }
        })
      })
    },
  }
}

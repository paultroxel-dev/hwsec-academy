import { esc } from '../render.js'
import { loadCatalog } from './catalog.js'
import { loadLessonIndex } from './data.js'

function findFlags(value, lessonId, results) {
  if (typeof value === 'string') {
    const sentences = value.split(/(?<=[.!?])\s+|\n+/)

    for (const part of sentences) {
      const sentence = part.trim()
      const count = sentence.split('VERIFY:').length - 1

      for (let i = 0; i < count; i++) {
        results.push({
          lessonId,
          sentence,
          key: `${lessonId}:${sentence.slice(0, 30)}`,
        })
      }
    }
    return
  }

  if (Array.isArray(value)) {
    value.forEach(item => findFlags(item, lessonId, results))
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach(item => findFlags(item, lessonId, results))
  }
}

function isResolved(key) {
  try {
    return localStorage.getItem(key) === 'resolved'
  } catch {
    return false
  }
}

export async function verifyView() {
  const [catalog, index] = await Promise.all([
    loadCatalog(),
    loadLessonIndex(),
  ])
  const results = []

  for (const item of catalog) {
    const response = await fetch(index.get(item.id))
    if (!response.ok) {
      throw new Error(`Could not scan lesson ${item.id}`)
    }

    const data = await response.json()
    findFlags(data, item.id, results)
  }

  const items = results.map((item, index) => `
    <div class="card">
      <label class="opt">
        <input type="checkbox" data-verify-index="${index}"
          ${isResolved(item.key) ? 'checked' : ''}>
        <strong>${esc(item.lessonId)}</strong>: ${esc(item.sentence)}
      </label>
    </div>`).join('')

  return {
    html: `<h1>VERIFY queue</h1>
      <p>Resolved states are stored on this device only.</p>
      <p id="verify-status" aria-live="polite"></p>
      ${items || '<p>No VERIFY flags found.</p>'}`,

    mount(app) {
      const status = app.querySelector('#verify-status')

      app.querySelectorAll('[data-verify-index]').forEach(checkbox => {
        checkbox.addEventListener('change', () => {
          const item = results[Number(checkbox.dataset.verifyIndex)]

          try {
            if (checkbox.checked) {
              localStorage.setItem(item.key, 'resolved')
            } else {
              localStorage.removeItem(item.key)
            }

            // Identical keys share the same persisted state.
            app.querySelectorAll('[data-verify-index]').forEach(other => {
              const otherItem = results[Number(other.dataset.verifyIndex)]
              if (otherItem.key === item.key) other.checked = checkbox.checked
            })
            status.textContent = ''
          } catch {
            checkbox.checked = !checkbox.checked
            status.textContent = 'Could not save the checkbox on this device.'
          }
        })
      })
    },
  }
}

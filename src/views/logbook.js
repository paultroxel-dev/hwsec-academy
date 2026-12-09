import { supabase } from '../api.js'
import { esc } from '../render.js'
import { loadUnits } from './data.js'

function today() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

async function loadEntries() {
  const rows = []
  const size = 1000

  for (let start = 0; ; start += size) {
    const { data, error } = await supabase
      .from('logbook')
      .select('id, lesson_id, session_date, notes, created_at')
      .order('session_date', { ascending: false })
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(start, start + size - 1)

    if (error) throw error
    rows.push(...data)
    if (data.length < size) return rows
  }
}

function downloadMarkdown(entries) {
  const ordered = [...entries].reverse()
  const lines = ['# Hardware Security Logbook', '']

  for (const entry of ordered) {
    lines.push(`## ${entry.session_date || 'No date'}`)
    lines.push(`Lesson: ${entry.lesson_id || 'None'}`, '')
    lines.push(...String(entry.notes).split('\n').map(line => `> ${line}`))
    lines.push('')
  }

  const blob = new Blob([lines.join('\n')], {
    type: 'text/markdown;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'hwsec-logbook.md'
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function renderEntries(entries) {
  if (!entries.length) return '<p>No logbook entries yet.</p>'

  return entries.map(entry => `<div class="card">
    <h3>${esc(entry.session_date || 'No date')}</h3>
    <p>Lesson: ${esc(entry.lesson_id || 'None')}</p>
    <p class="prose">${esc(entry.notes)}</p>
  </div>`).join('')
}

export async function logbookView() {
  const [units, entries] = await Promise.all([
    loadUnits(),
    loadEntries(),
  ])

  const ids = [...new Set(units.flatMap(unit => unit.lessons))]
  const options = ids.map(id =>
    `<option value="${esc(id)}">${esc(id)}</option>`
  ).join('')

  return {
    html: `<h1>Lab logbook</h1>
      <form id="logbook-form" class="card">
        <label>Date
          <input name="date" type="date" value="${today()}" required>
        </label>
        <label>Lesson
          <select name="lesson">
            <option value="">None</option>${options}
          </select>
        </label>
        <label>Notes
          <textarea name="notes" rows="5" required></textarea>
        </label>
        <button type="submit">Save entry</button>
        <span id="logbook-status" aria-live="polite"></span>
      </form>
      <button id="logbook-export" type="button">Export Markdown</button>
      <span id="export-status" aria-live="polite"></span>
      <h2>Entries</h2>
      <div id="logbook-entries">${renderEntries(entries)}</div>`,

    mount(app) {
      const form = app.querySelector('#logbook-form')
      const status = app.querySelector('#logbook-status')
      const list = app.querySelector('#logbook-entries')
      const exportButton = app.querySelector('#logbook-export')
      const exportStatus = app.querySelector('#export-status')

      form.addEventListener('submit', async event => {
        event.preventDefault()
        const button = form.querySelector('button')
        const notes = form.elements.notes.value.trim()

        if (!notes) {
          status.textContent = 'Enter some notes first.'
          return
        }

        button.disabled = true
        status.textContent = 'Saving…'

        try {
          const { data, error: sessionError } =
            await supabase.auth.getSession()
          if (sessionError) throw sessionError
          if (!data.session) throw new Error('Please sign in again.')

          const { error } = await supabase.from('logbook').insert({
            user_id: data.session.user.id,
            lesson_id: form.elements.lesson.value || null,
            session_date: form.elements.date.value,
            notes,
          })
          if (error) throw error

          form.elements.notes.value = ''
          status.textContent = 'Saved.'
          try {
            list.innerHTML = renderEntries(await loadEntries())
          } catch {
            status.textContent = 'Saved, but the list could not refresh.'
          }
        } catch (error) {
          status.textContent = `Save failed: ${error.message}`
        } finally {
          button.disabled = false
        }
      })

      exportButton.addEventListener('click', async () => {
        exportButton.disabled = true
        exportStatus.textContent = 'Preparing export…'

        try {
          const latest = await loadEntries()
          downloadMarkdown(latest)
          exportStatus.textContent = 'Download started.'
        } catch (error) {
          exportStatus.textContent = `Export failed: ${error.message}`
        } finally {
          exportButton.disabled = false
        }
      })
    },
  }
}

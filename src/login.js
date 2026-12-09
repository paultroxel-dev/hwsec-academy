import { supabase } from './api.js'

export function showLogin(app, onDone) {
  app.innerHTML = `<form id="login" class="card">
    <input id="email" type="email" placeholder="Email" required>
    <input id="pw" type="password" placeholder="Password" required>
    <button>Sign in</button> <span id="err"></span></form>`
  app.querySelector('#login').onsubmit = async e => {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithPassword({
      email: app.querySelector('#email').value,
      password: app.querySelector('#pw').value })
    if (error) app.querySelector('#err').textContent = error.message
    else onDone()
  }
}


import { useState } from 'react'
import { supabase } from './lib/supabase'
import './App.css'

function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [message, setMessage] = useState('')

  async function login(e) {
    e.preventDefault()
    setMessage('Logging in...')

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {
      setMessage(error.message)
      return
    }

    setUser(data.user)
    setMessage('')
  }

  async function logout() {
    await supabase.auth.signOut()
    setUser(null)
  }

  if (user) {
    return (
      <div style={{ padding: 30, fontFamily: 'Arial' }}>
        <h1>🩸 Red-Pulse</h1>
        <h2>Donor Dashboard</h2>
        <p>Welcome, {user.email}</p>
        <p>Your account is successfully connected.</p>

        <div style={{
          background: '#fff0f0',
          padding: 20,
          borderRadius: 12,
          maxWidth: 500
        }}>
          <h3>Donor Portal</h3>
          <p>Manage your blood donation profile.</p>
          <p>🩸 Blood donation saves lives.</p>
          <p>📍 Keep your address updated.</p>
          <p>❤️ Update your availability when needed.</p>
        </div>

        <button onClick={logout}>Logout</button>
      </div>
    )
  }

  return (
    <div style={{
      maxWidth: 400,
      margin: '70px auto',
      padding: 25,
      fontFamily: 'Arial'
    }}>
      <h1>🩸 Red-Pulse</h1>
      <h2>Donor Login</h2>

      <form onSubmit={login}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />

        <br /><br />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />

        <br /><br />

        <button type="submit">Login</button>
      </form>

      <p>{message}</p>
    </div>
  )
}

export default App

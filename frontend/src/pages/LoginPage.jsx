import React, { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { request } from '../api/client'

export default function LoginPage() {
  const { login, role, token } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  if (token) return <Navigate to={role === 'doctor' ? '/doctor' : '/my-appointments'} replace />

  async function signIn(event) {
    event.preventDefault()
    setError('')
    setPending(true)
    try {
      login(await request('/auth/login', { method: 'POST', body: { email, password } }))
    } catch (failure) {
      setError(failure.message)
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="login-layout">
      <section className="clinic-intro" aria-labelledby="clinic-intro-title">
        <h1 id="clinic-intro-title">Book your visit to MediSlot Clinic</h1>
        <p>Choose a specialist, compare consultation fees, and book an in-person or video visit.</p>
        <p>Sign in to see your upcoming appointments and track their status.</p>
      </section>

      <section className="form-panel">
        <h2>Sign in</h2>
        <form onSubmit={signIn}>
          <label>Email<input type="email" autoComplete="username" value={email}
            onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" autoComplete="current-password" value={password}
            onChange={(event) => setPassword(event.target.value)} required /></label>
          {error && <p role="alert">{error}</p>}
          <button disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </section>
    </div>
  )
}

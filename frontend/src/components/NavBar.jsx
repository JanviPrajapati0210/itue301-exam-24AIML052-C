import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function NavBar() {
  const { role, token, logout } = useAuth()
  const navigate = useNavigate()

  function signOut() {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <header>
      <nav aria-label="Main navigation">
        <Link className="brand" to="/">MediSlot Clinic</Link>
        {role === 'patient' && <>
          <Link to="/book">Book appointment</Link>
          <Link to="/my-appointments">My appointments</Link>
        </>}
        {role === 'doctor' && <Link to="/doctor">Doctor panel</Link>}
        {token && <button type="button" onClick={signOut}>Sign out</button>}
      </nav>
    </header>
  )
}

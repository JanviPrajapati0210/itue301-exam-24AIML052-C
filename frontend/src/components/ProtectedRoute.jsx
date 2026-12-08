import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ role }) {
  const auth = useAuth()
  if (!auth.token) return <Navigate to="/" replace />
  if (role && auth.role !== role) return <Navigate to="/my-appointments" replace />
  return <Outlet />
}

import React, { useEffect, useState } from 'react'
import { request } from '../api/client'
import { useAuth } from '../context/AuthContext'
import AppointmentCard from '../components/AppointmentCard'

const statuses = ['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled']
const visitTypes = ['All', 'in-person', 'video']

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('All')
  const [visitType, setVisitType] = useState('All')

  useEffect(() => {
    const controller = new AbortController()
    async function loadAppointments() {
      setLoading(true)
      try {
        const data = await request('/appointments/my', { token, signal: controller.signal })
        if (!controller.signal.aborted) setAppointments(data.appointments)
      } catch (failure) {
        if (controller.signal.aborted) return
        if (failure.status === 401) logout()
        else setError('Unable to load your appointments. Please try again.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    loadAppointments()
    return () => controller.abort()
  }, [token, logout])

  async function cancel(appointmentNo) {
    const appointment = appointments.find((item) => item.appointmentNo === appointmentNo)
    setError('')
    try {
      const data = await request(`/appointments/${appointment._id}/cancel`, { token, method: 'PATCH' })
      setAppointments((current) => current.map((item) =>
        item._id === data.appointment._id ? data.appointment : item,
      ))
    } catch (failure) {
      if (failure.status === 401) logout()
      else setError(failure.message)
    }
  }

  const visible = appointments.filter((item) =>
    (status === 'All' || item.status === status) &&
    (visitType === 'All' || item.visitType === visitType),
  )

  return (
    <section>
      <h1>My appointments</h1>
      <div className="filters">
        <label>Status<select value={status} onChange={(event) => setStatus(event.target.value)}>
          {statuses.map((item) => <option key={item}>{item}</option>)}
        </select></label>
        <label>Visit type<select value={visitType} onChange={(event) => setVisitType(event.target.value)}>
          {visitTypes.map((item) => <option key={item}>{item}</option>)}
        </select></label>
      </div>
      {loading && <p role="status">Loading appointments…</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && !visible.length && <p>No appointments match these filters.</p>}
      <div className="appointment-grid">
        {visible.map((appointment) => (
          <AppointmentCard key={appointment._id} {...appointment}
            doctorName={appointment.doctorId?.name ?? 'Doctor'} onCancel={cancel} />
        ))}
      </div>
    </section>
  )
}

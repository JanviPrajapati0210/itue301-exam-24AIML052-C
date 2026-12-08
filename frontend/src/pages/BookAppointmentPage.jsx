import React, { useEffect, useState } from 'react'
import { request } from '../api/client'
import { useAuth } from '../context/AuthContext'

const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30']

const clinicDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
})

export default function BookAppointmentPage() {
  const earliestDate = clinicDate.format(new Date())
  const { token, logout } = useAuth()
  const [pending, setPending] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [doctors, setDoctors] = useState([])
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('')
  const [visitType, setVisitType] = useState('in-person')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    async function loadDoctors() {
      try {
        const payload = await request('/doctors', { signal: controller.signal })
        if (!controller.signal.aborted) setDoctors(payload.doctors)
      } catch {
        if (!controller.signal.aborted) setError('Unable to load doctors. Please try again.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    loadDoctors()
    return () => controller.abort()
  }, [])

  async function book(event) {
    event.preventDefault()
    setError('')
    setConfirmation('')
    if (date < clinicDate.format(new Date())) {
      setError('Choose today or a later date.')
      return
    }
    setPending(true)
    try {
      const data = await request('/appointments', {
        method: 'POST', token, body: { doctorId, date, timeSlot, visitType },
      })
      setConfirmation(data.appointment.appointmentNo)
    } catch (failure) {
      if (failure.status === 401) logout()
      else setError(failure.message)
    } finally {
      setPending(false)
    }
  }

  const selectedDoctor = doctors.find((doctor) => doctor._id === doctorId)
  const fee = selectedDoctor
    ? visitType === 'video' ? Math.round(selectedDoctor.consultationFee * 0.8) : selectedDoctor.consultationFee
    : null

  return (
    <section className="form-panel">
      <h1>Book an appointment</h1>
      {loading && <p role="status">Loading doctors…</p>}
      {error && <p role="alert">{error}</p>}
      <form onSubmit={book}>
        <label>Doctor<select value={doctorId} onChange={(event) => setDoctorId(event.target.value)} required>
          <option value="">Choose a doctor</option>
          {doctors.map((doctor) => (
            <option key={doctor._id} value={doctor._id} disabled={!doctor.isAvailable}>
              {doctor.name} · {doctor.specialization} · ₹{doctor.consultationFee}
            </option>
          ))}
        </select></label>
        <label>Date<input type="date" min={earliestDate} value={date} onChange={(event) => setDate(event.target.value)} required /></label>
        <label>Time slot<select value={timeSlot} onChange={(event) => setTimeSlot(event.target.value)} required>
          <option value="">Choose a time</option>
          {timeSlots.map((slot) => <option key={slot}>{slot}</option>)}
        </select></label>
        <label>Visit type<select value={visitType} onChange={(event) => setVisitType(event.target.value)}>
          <option value="in-person">In person</option>
          <option value="video">Video</option>
        </select></label>
        <output aria-live="polite">Payable fee: ₹{fee ?? '—'}</output>
        <button disabled={pending || !selectedDoctor}>{pending ? 'Booking…' : 'Book appointment'}</button>
        {confirmation && <p role="status">Appointment booked. Number {confirmation}.</p>}
      </form>
    </section>
  )
}

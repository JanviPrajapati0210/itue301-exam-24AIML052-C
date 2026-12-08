import React from 'react'

const statusColors = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'gray',
}

export default function AppointmentCard({
  appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel,
}) {
  const [year, month, day] = date.slice(0, 10).split('-')

  return (
    <article className="appointment">
      <div className="card-heading">
        <h2>{doctorName}</h2>
        <span className={`pill ${statusColors[status]}`}>{status}</span>
      </div>
      <p>Appointment {appointmentNo}</p>
      <p>{day}/{month}/{year} at {timeSlot}</p>
      <p>{visitType === 'video' ? <span className="pill teal">VIDEO</span> : 'In person'}</p>
      <p>Fee ₹{fee}</p>
      {status === 'booked' && (
        <button type="button" onClick={() => onCancel(appointmentNo)}>Cancel</button>
      )}
    </article>
  )
}

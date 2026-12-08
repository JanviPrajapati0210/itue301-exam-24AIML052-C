const mongoose = require('mongoose')
const { timeSlots, visitTypes } = require('../appointmentRules')

module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body ?? {}
  const normalizedDate = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? new Date(`${date}T00:00:00.000Z`)
    : new Date(NaN)
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date())

  let message
  if (!mongoose.isObjectIdOrHexString(doctorId)) message = 'doctorId must be a valid ObjectId.'
  else if (Number.isNaN(normalizedDate.getTime()) || normalizedDate.toISOString().slice(0, 10) !== date || date < today) {
    message = 'Enter a valid appointment date today or later (YYYY-MM-DD).'
  } else if (!timeSlots.includes(timeSlot)) message = 'Choose an allowed time slot.'
  else if (!visitTypes.includes(visitType)) message = 'Choose in-person or video.'

  if (message) return res.status(400).json({ success: false, message })
  req.appointmentInput = { doctorId, date: normalizedDate, timeSlot, visitType }
  next()
}

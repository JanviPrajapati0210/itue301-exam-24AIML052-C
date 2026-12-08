const { randomUUID } = require('node:crypto')
const express = require('express')
const Appointment = require('../models/Appointment')
const Doctor = require('../models/Doctor')
const authGuard = require('../middleware/authGuard')
const authorize = require('../middleware/authorize')
const validateAppointment = require('../middleware/validateAppointment')
const { visitProgress } = require('../appointmentRules')

const appointmentEvents = require('../events/appointmentEvents')

const router = express.Router()
router.use(authGuard)

router.post('/', authorize('patient'), validateAppointment, async (req, res) => {
  const { doctorId, date, timeSlot, visitType } = req.appointmentInput
  const doctor = await Doctor.findById(doctorId)
  if (!doctor?.isAvailable) {
    return res.status(400).json({ success: false, message: 'The selected doctor is unavailable.' })
  }
  const clash = await Appointment.exists({ doctorId, date, timeSlot, status: { $ne: 'cancelled' } })
  if (clash) {
    return res.status(409).json({ success: false, message: 'This doctor already has an appointment in that slot.' })
  }
  const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee
  const appointment = await Appointment.create({
    doctorId, date, timeSlot, visitType, fee, patientId: req.user.id,
    appointmentNo: `MS-${randomUUID()}`,
  })
  appointmentEvents.emit('appointment-booked', {
    appointmentNo: appointment.appointmentNo, doctorName: doctor.name, date, timeSlot,
  })
  res.status(201).json({ success: true, appointment })
})

router.get('/my', authorize('patient'), async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 }).populate('doctorId', 'name specialization')
  res.json({ success: true, appointments })
})

router.patch('/:id/cancel', async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' })
  if (!appointment.patientId.equals(req.user.id)) {
    return res.status(403).json({ success: false, message: 'You can only cancel your own appointments.' })
  }
  const cancelled = await Appointment.findOneAndUpdate(
    { _id: appointment.id, status: 'booked' },
    { status: 'cancelled' },
    { new: true, runValidators: true },
  ).populate('doctorId', 'name specialization')
  if (!cancelled) return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled.' })
  res.json({ success: true, appointment: cancelled })
})

router.patch('/:id/status', authorize('doctor'), async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' })
  const position = visitProgress.indexOf(appointment.status)
  const nextStatus = position >= 0 ? visitProgress[position + 1] : undefined
  if (!nextStatus || (req.body?.status !== undefined && req.body.status !== nextStatus)) {
    return res.status(400).json({ success: false, message: 'Move the appointment to its next status only.' })
  }
  const updated = await Appointment.findOneAndUpdate(
    { _id: appointment.id, status: appointment.status },
    { status: nextStatus },
    { new: true, runValidators: true },
  ).populate('doctorId', 'name specialization')
  if (!updated) return res.status(400).json({ success: false, message: 'The appointment status already changed.' })
  res.json({ success: true, appointment: updated })
})

module.exports = router

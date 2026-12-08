const mongoose = require('mongoose')
const { timeSlots, visitTypes, visitProgress } = require('../appointmentRules')

const schema = new mongoose.Schema({
  appointmentNo: { type: String, required: true, unique: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, enum: timeSlots, required: true },
  visitType: { type: String, enum: visitTypes, default: 'in-person' },
  fee: { type: Number, min: 0, required: true },
  status: { type: String, enum: [...visitProgress, 'cancelled'], default: 'booked' },
}, { timestamps: true, collection: 'Appointment' })

schema.index({ doctorId: 1, date: 1, timeSlot: 1 }, {
  unique: true,
  partialFilterExpression: { status: { $in: visitProgress } },
})
schema.index({ patientId: 1, date: -1 })

module.exports = mongoose.model('Appointment', schema)

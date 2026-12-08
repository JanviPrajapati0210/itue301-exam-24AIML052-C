require('dotenv').config({ quiet: true })
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const Doctor = require('./models/Doctor')
const User = require('./models/User')

const doctors = [
  { name: 'Dr. Asha Desai', specialization: 'Cardiology', consultationFee: 500, isAvailable: true },
  { name: 'Dr. Neel Shah', specialization: 'Dermatology', consultationFee: 650, isAvailable: true },
  { name: 'Dr. Riya Patel', specialization: 'Pediatrics', consultationFee: 450, isAvailable: false },
]

async function seed() {
  const { MONGO_URI, SEED_DOCTOR_PASSWORD } = process.env
  if (!MONGO_URI) throw new Error('Set MONGO_URI in backend/.env.')
  if (SEED_DOCTOR_PASSWORD && Buffer.byteLength(SEED_DOCTOR_PASSWORD) > 72) {
    throw new Error('SEED_DOCTOR_PASSWORD must be at most 72 bytes.')
  }
  await mongoose.connect(MONGO_URI)
  await User.init()
  for (const doctor of doctors) {
    await Doctor.updateOne({ name: doctor.name }, { $setOnInsert: doctor }, { upsert: true, runValidators: true })
  }
  if (SEED_DOCTOR_PASSWORD) {
    await User.updateOne({ email: 'doctor@medislot.example' }, {
      name: 'MediSlot doctor', password: await bcrypt.hash(SEED_DOCTOR_PASSWORD, 12),
      phone: '5550102000', role: 'doctor',
    }, { upsert: true, runValidators: true })
    console.log('Doctor login ready for doctor@medislot.example.')
  }
  console.log('Three sample doctors are available in the Doctor collection.')
}

seed().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
}).finally(() => mongoose.disconnect())

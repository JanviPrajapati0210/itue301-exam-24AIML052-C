require('dotenv').config({ quiet: true })
const mongoose = require('mongoose')
const app = require('./app')
require('./listeners/reminderListener')

async function start() {
  const { MONGO_URI, JWT_SECRET, PORT = 3000 } = process.env
  if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in backend/.env.')
  await mongoose.connect(MONGO_URI)
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()))
  app.listen(PORT, () => console.log(`MediSlot API listening on port ${PORT}`))
}

start().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
  return mongoose.disconnect()
})

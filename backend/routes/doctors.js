const express = require('express')
const NodeCache = require('node-cache')
const Doctor = require('../models/Doctor')
const authGuard = require('../middleware/authGuard')
const authorize = require('../middleware/authorize')

const router = express.Router()
const cache = new NodeCache({ stdTTL: 60 })
const cacheKey = 'doctors:all'
let cacheVersion = 0

router.get('/', async (req, res) => {
  const cached = cache.get(cacheKey)
  if (cached) return res.set('X-Cache', 'HIT').json({ success: true, doctors: cached })

  const version = cacheVersion
  const doctors = await Doctor.find().sort({ name: 1 }).lean()
  if (version === cacheVersion) cache.set(cacheKey, doctors)
  res.set('X-Cache', 'MISS')
  res.json({ success: true, doctors })
})

router.patch('/:id', authGuard, authorize('doctor'), async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(req.params.id, [
    { $set: { isAvailable: { $not: ['$isAvailable'] } } },
  ], { new: true })
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found.' })
  cacheVersion += 1
  cache.del(cacheKey)
  res.json({ success: true, doctor })
})

module.exports = router

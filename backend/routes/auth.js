const express = require('express')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

const router = express.Router()

function publicUser({ id, name, email, phone, role }) {
  return { id, name, email, phone, role }
}

router.post('/register', async (req, res) => {
  const { name, email, password, phone } = req.body ?? {}
  if (typeof password !== 'string' || !password || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ success: false, message: 'Enter a password between 1 and 72 bytes.' })
  }
  const user = await User.create({ name, email, phone, password: await bcrypt.hash(password, 12) })
  res.status(201).json({ success: true, user: publicUser(user) })
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {}
  if (typeof email !== 'string' || typeof password !== 'string' || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ success: false, message: 'Enter your email and password.' })
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password')
  if (!user || !await bcrypt.compare(password, user.password)) {
    return res.status(401).json({ success: false, message: 'Incorrect email or password.' })
  }
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' })
  res.json({ success: true, user: publicUser(user), token })
})

module.exports = router

module.exports = function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)
  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map((item) => item.message)
    return res.status(400).json({ success: false, message: 'Validation failed.', errors })
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid identifier.' })
  }
  if (error.code === 11000) {
    let message = 'A record with that value already exists.'
    if (error.keyPattern?.email) message = 'Email already registered.'
    if (error.keyPattern?.doctorId) message = 'This doctor already has an appointment in that slot.'
    return res.status(409).json({ success: false, message })
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Malformed JSON body.' })
  }
  console.error(error)
  res.status(500).json({ success: false, message: 'Internal server error.' })
}

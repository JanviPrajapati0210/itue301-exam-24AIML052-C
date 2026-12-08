const jwt = require('jsonwebtoken')

module.exports = function authGuard(req, res, next) {
  const [scheme, token, extra] = (req.get('Authorization') || '').split(' ')
  if (scheme?.toLowerCase() !== 'bearer' || !token || extra) {
    return res.status(401).json({ success: false, message: 'A Bearer token is required.' })
  }
  try {
    const { id, role } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
    if (!id || !role) throw new Error('Missing claims')
    req.user = { id, role }
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' })
  }
  next()
}

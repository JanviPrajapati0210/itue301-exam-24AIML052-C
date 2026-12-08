module.exports = function requestLogger(req, res, next) {
  const requestPath = req.path
  const start = process.hrtime.bigint()
  res.on('finish', () => {
    const milliseconds = Number(process.hrtime.bigint() - start) / 1e6
    console.log(`[${req.method}] [${requestPath}] [${res.statusCode}] [${milliseconds.toFixed(2)} ms]`)
  })
  next()
}

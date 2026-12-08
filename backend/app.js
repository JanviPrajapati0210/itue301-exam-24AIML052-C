const express = require('express')
const cors = require('cors')
const requestLogger = require('./middleware/requestLogger')
const notFound = require('./middleware/notFound')
const errorHandler = require('./middleware/errorHandler')

const app = express()
app.use(requestLogger)
app.use(cors({ exposedHeaders: ['X-Cache'] }))
app.use(express.json())
app.use('/api/v1/auth', require('./routes/auth'))
app.use('/api/v1/doctors', require('./routes/doctors'))
app.use('/api/v1/appointments', require('./routes/appointments'))
app.use(notFound)
app.use(errorHandler)

module.exports = app

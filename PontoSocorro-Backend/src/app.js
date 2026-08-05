const express = require('express')
const cors = require('cors')

const authRoutes = require('./routes/authRoutes')
const enderecoRoutes = require('./routes/enderecoRoutes')
const errorHandler = require('./middlewares/errorHandler')

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/endereco', enderecoRoutes)

app.use(errorHandler)

module.exports = app
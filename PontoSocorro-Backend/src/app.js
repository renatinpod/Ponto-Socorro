const express = require('express')
const cors = require('cors')

const authRoutes = require('./routes/authRoutes')
const enderecoRoutes = require('./routes/enderecoRoutes')
const protocolosRoutes = require('./routes/protocolosRoutes')
const avaliacoesRoutes = require('./routes/avaliacoesRoutes')
const estabelecimentoRoutes = require('./routes/estabelecimentoRoutes')
const usuarioRoutes = require('./routes/usuarioRoutes')
const municipioRoutes = require('./routes/municipioRoutes')
const errorHandler = require('./middlewares/errorHandler')

const app = express()
app.set('trust proxy', 1)

app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/endereco', enderecoRoutes)
app.use('/api/protocolos', protocolosRoutes)
app.use('/api/avaliacoes', avaliacoesRoutes)
app.use('/api/estabelecimentos', estabelecimentoRoutes)
app.use('/api/usuario', usuarioRoutes)
app.use('/api/municipio', municipioRoutes)

app.use(errorHandler)

module.exports = app
const express = require('express')
const cors = require('cors')
const path = require('path')
const fs = require('fs')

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

// Disponibiliza a página de redefinição de senha pelo navegador
const webDir = path.join(__dirname, '..', 'dist')
const paginaInicial = path.join(webDir, 'index.html')

if (fs.existsSync(paginaInicial)) {
    app.use(express.static(webDir, { index: false }))

    app.get('/', (req, res) => {
        res.set('Cache-Control', 'no-store')
        res.sendFile(paginaInicial)
    })

    app.get('/redefinir-senha', (req, res) => {
        res.set('Cache-Control', 'no-store')
        res.sendFile(paginaInicial)
    })
}

app.use(errorHandler)

module.exports = app

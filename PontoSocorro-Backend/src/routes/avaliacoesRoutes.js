const express = require('express')
const router = express.Router()
const autenticar = require('../middlewares/authMiddleware')
const { criarAvaliacao } = require('../controllers/avaliacoesController')

router.post('/', autenticar, criarAvaliacao)

module.exports = router
const express = require('express')
const router = express.Router()
const authOpcional = require('../middlewares/authOpcional')
const { criarAvaliacao } = require('../controllers/avaliacoesController')

router.post('/', authOpcional, criarAvaliacao)

module.exports = router
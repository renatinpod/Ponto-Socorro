const express = require('express')
const router = express.Router()
const { criarAvaliacao } = require('../controllers/avaliacoesController')

router.post('/', criarAvaliacao)

module.exports = router
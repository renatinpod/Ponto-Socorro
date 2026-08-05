const express = require('express')
const { consultarCep } = require('../controllers/enderecoController')

const router = express.Router()

router.get('/:cep', consultarCep)

module.exports = router
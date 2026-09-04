const express = require('express')
const { buscarEstabelecimentoPorCnes } = require('../controllers/estabelecimentoController')

const router = express.Router()

router.get('/:cnes', buscarEstabelecimentoPorCnes)

module.exports = router
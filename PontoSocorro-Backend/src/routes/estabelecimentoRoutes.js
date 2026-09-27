const express = require('express')
const { buscarEstabelecimentoPorCnes, listarEstabelecimentos } = require('../controllers/estabelecimentoController')
const { obterRota } = require('../controllers/rotaController')

const router = express.Router()

router.get('/', listarEstabelecimentos)
router.get('/:cnes/rota', obterRota)
router.get('/:cnes', buscarEstabelecimentoPorCnes)

module.exports = router

const express = require('express')
const router = express.Router()
const { listarProtocolos, buscarProtocoloPorId } = require('../controllers/protocolosController')

router.get('/', listarProtocolos)
router.get('/:id', buscarProtocoloPorId)

module.exports = router
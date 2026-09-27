const express = require('express')
const router = express.Router()
const autenticar = require('../middlewares/authMiddleware')
const { buscarPerfil, atualizarPerfil } = require('../controllers/usuarioController')
const { geocodificarResidencia } = require('../controllers/localizacaoController')

router.get('/perfil', autenticar, buscarPerfil)
router.put('/perfil', autenticar, atualizarPerfil)
router.get('/perfil/coordenadas', autenticar, geocodificarResidencia)

module.exports = router

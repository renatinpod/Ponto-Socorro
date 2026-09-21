const express = require('express')
const router = express.Router()
const autenticar = require('../middlewares/authMiddleware')
const { buscarPerfil, atualizarPerfil } = require('../controllers/usuarioController')

router.get('/perfil', autenticar, buscarPerfil)
router.put('/perfil', autenticar, atualizarPerfil)

module.exports = router

const express = require('express')
const router = express.Router()

const authOpcional = require('../middlewares/authOpcional')

const {
    criarAvaliacao,
    registrarRecomendacoes
} = require('../controllers/avaliacoesController')

// Registra avaliações de usuários logados e anônimos.
router.post('/', authOpcional, criarAvaliacao)

// Registra as unidades de saúde recomendadas.
router.post(
    '/:idAvaliacao/recomendacoes',
    authOpcional,
    registrarRecomendacoes
)

module.exports = router

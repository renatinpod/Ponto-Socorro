const express = require('express')
const autenticarMunicipio = require('../middlewares/autenticarMunicipio')
const {
    login, listarCatalogo, listarUnidades, obterUnidade,
    criarUnidade, atualizarUnidade, excluirUnidade,
} = require('../controllers/municipioController')
const {
    esqueciSenha, redefinirSenha, alterarSenha,
} = require('../controllers/municipioSenhaController')

const router = express.Router()

function limitarTentativas({ janelaMs, maximo }) {
    const registros = new Map()

    setInterval(() => {
        const agora = Date.now()
        for (const [chave, registro] of registros) {
            if (registro.expiraEm <= agora) registros.delete(chave)
        }
    }, janelaMs).unref()

    return (req, res, next) => {
        const agora = Date.now()
        const registro = registros.get(req.ip)

        if (!registro || registro.expiraEm <= agora) {
            registros.set(req.ip, { contagem: 1, expiraEm: agora + janelaMs })
            return next()
        }

        registro.contagem += 1
        if (registro.contagem > maximo) {
            res.set('Retry-After', String(Math.ceil((registro.expiraEm - agora) / 1000)))
            return res.status(429).json({ error: 'Muitas tentativas. Aguarde alguns minutos.' })
        }
        next()
    }
}

router.post('/login', limitarTentativas({ janelaMs: 15 * 60 * 1000, maximo: 10 }), login)
router.post('/esqueci-senha', limitarTentativas({ janelaMs: 15 * 60 * 1000, maximo: 5 }), esqueciSenha)
router.post('/redefinir-senha', limitarTentativas({ janelaMs: 15 * 60 * 1000, maximo: 10 }), redefinirSenha)

router.use(autenticarMunicipio)
router.put('/senha', alterarSenha)
router.get('/catalogo', listarCatalogo)
router.get('/unidades', listarUnidades)
router.get('/unidades/:cnes', obterUnidade)
router.post('/unidades', criarUnidade)
router.put('/unidades/:cnes', atualizarUnidade)
router.delete('/unidades/:cnes', excluirUnidade)

module.exports = router
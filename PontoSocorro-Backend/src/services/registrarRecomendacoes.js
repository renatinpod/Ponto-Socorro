
const crypto = require('node:crypto')

function gerarTokenRecomendacao() {
    const token = crypto.randomBytes(32).toString('hex')

    return {
        token,
        hash: calcularHash(token)
    }
}

function calcularHash(token) {
    return crypto
        .createHash('sha256')
        .update(token)
        .digest('hex')
}

function validarToken(token, hashArmazenado) {
    if (
        typeof token !== 'string' ||
        !/^[a-f0-9]{64}$/.test(token) ||
        typeof hashArmazenado !== 'string' ||
        !/^[a-f0-9]{64}$/.test(hashArmazenado)
    ) {
        return false
    }

    return crypto.timingSafeEqual(
        Buffer.from(calcularHash(token), 'hex'),
        Buffer.from(hashArmazenado, 'hex')
    )
}

function validarCriterio(
    criterio,
    encaminhamento,
    usuarioIdentificado
) {
    if (encaminhamento === 'emergencia') {
        return criterio === 'encaminhamento_hospitalar'
    }

    if (encaminhamento === 'ubs') {
        if (criterio === 'localizacao_atual') {
            return true
        }

        if (
            criterio === 'referencia_residencial' &&
            usuarioIdentificado
        ) {
            return true
        }
    }

    return false
}

module.exports = {
    gerarTokenRecomendacao,
    calcularHash,
    validarToken,
    validarCriterio
}

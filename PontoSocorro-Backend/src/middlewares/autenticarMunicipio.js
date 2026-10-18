const jwt = require('jsonwebtoken')

function autenticarMunicipio(req, res, next) {
    const [tipo, token] = (req.headers.authorization || '').split(' ')
    if (tipo !== 'Bearer' || !token) {
        return res.status(401).json({ error: 'Token não fornecido' })
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET)
        if (payload.papel !== 'municipio' || !payload.idMunicipio) {
            return res.status(403).json({ error: 'Acesso restrito ao município' })
        }
        req.municipio = { idMunicipio: payload.idMunicipio }
        next()
    } catch (error) {
        return res.status(401).json({ error: 'Token inválido ou expirado' })
    }
}

module.exports = autenticarMunicipio
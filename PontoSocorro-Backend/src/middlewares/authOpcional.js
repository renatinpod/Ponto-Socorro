const jwt = require('jsonwebtoken')

function authOpcional(req, res, next) {
    const authHeader = req.headers.authorization

    if (!authHeader) return next()

    const [tipo, token] = authHeader.split(' ')
    if (tipo !== 'Bearer' || !token) {
        return res.status(401).json({ error: 'Token inválido' })
    }

    try {
        req.usuario = jwt.verify(token, process.env.JWT_SECRET)
        next()
    } catch (error) {
        return res.status(401).json({ error: 'Token inválido ou expirado' })
    }
}

module.exports = authOpcional
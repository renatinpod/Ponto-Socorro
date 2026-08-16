const pool = require('../config/db')

async function listarProtocolos(req, res, next) {
    try {
        const [rows] = await pool.query(
            'SELECT id, titulo, palavras_chave FROM protocolos_triagem'
        )
        res.json(rows)
    } catch (error) {
        next(error)
    }
}

async function buscarProtocoloPorId(req, res, next) {
    try {
        const { id } = req.params
        const [rows] = await pool.query(
            'SELECT id, titulo, conteudo FROM protocolos_triagem WHERE id = ?',
            [id]
        )

        if (rows.length === 0) {
            return res.status(404).json({ erro: 'Protocolo não encontrado' })
        }

        res.json(rows[0])
    } catch (error) {
        next(error)
    }
}

module.exports = { listarProtocolos, buscarProtocoloPorId }
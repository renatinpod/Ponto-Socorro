const pool = require('../config/db')

async function criarAvaliacao(req, res, next) {
    try {
        const { protocoloId, respostas, resultadoCor, carteiraSus } = req.body

        if (!carteiraSus) {
            return res.status(400).json({ erro: 'Carteira do SUS é obrigatória' })
        }

        const [result] = await pool.query(
            'INSERT INTO avaliacoes (Usuario_Carteira_do_SUS, protocolo_id, resultado_cor) VALUES (?, ?, ?)',
            [carteiraSus, protocoloId, resultadoCor]
        )

        const idAvaliacao = result.insertId

        for (let i = 0; i < respostas.length; i++) {
            await pool.query(
                'INSERT INTO avaliacao_respostas (idAvaliacao, pergunta_id, resposta, ordem) VALUES (?, ?, ?, ?)',
                [idAvaliacao, respostas[i].perguntaId, respostas[i].resposta, i + 1]
            )
        }

        res.status(201).json({ idAvaliacao, resultadoCor })
    } catch (error) {
        next(error)
    }
}

module.exports = { criarAvaliacao }
const pool = require('../config/db')

async function criarAvaliacao(req, res, next) {
    const { protocoloId, respostas, resultadoCor } = req.body
    const carteiraSus = req.usuario?.carteiraDoSus ?? null

    if (
        typeof protocoloId !== 'string' ||
        !Array.isArray(respostas) ||
        respostas.length === 0 ||
        !['vermelho', 'laranja', 'amarelo', 'verde', 'azul'].includes(resultadoCor) ||
        respostas.some((item) =>
            typeof item?.perguntaId !== 'string' ||
            !['sim', 'nao'].includes(item?.resposta)
        )
    ) {
        return res.status(400).json({ error: 'Dados da avaliação inválidos' })
    }

    let conexao

    try {
        conexao = await pool.getConnection()
        await conexao.beginTransaction()

        const [result] = await conexao.query(
            `INSERT INTO avaliacoes
             (Usuario_Carteira_do_SUS, protocolo_id, resultado_cor)
             VALUES (?, ?, ?)`,
            [carteiraSus, protocoloId, resultadoCor]
        )

        const idAvaliacao = result.insertId

        for (let i = 0; i < respostas.length; i++) {
            await conexao.query(
                `INSERT INTO avaliacao_respostas
                 (idAvaliacao, pergunta_id, resposta, ordem)
                 VALUES (?, ?, ?, ?)`,
                [idAvaliacao, respostas[i].perguntaId, respostas[i].resposta, i + 1]
            )
        }

        await conexao.commit()
        res.status(201).json({ idAvaliacao, resultadoCor })
    } catch (error) {
        if (conexao) await conexao.rollback()
        next(error)
    } finally {
        if (conexao) conexao.release()
    }
}

module.exports = { criarAvaliacao }
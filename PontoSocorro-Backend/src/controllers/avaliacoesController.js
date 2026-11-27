
const pool = require('../config/db')
const crypto = require('node:crypto')
const { validarAvaliacao } = require('../services/validarAvaliacao')

async function criarAvaliacao(req, res, next) {
    const { protocoloId, respostas, resultadoCor } = req.body

    // Usuários anônimos não possuem identificação pelo SUS.
    const carteiraSus = req.usuario?.carteiraDoSus ?? null

    if (
        typeof protocoloId !== 'string' ||
        !Array.isArray(respostas) ||
        respostas.length === 0 ||
        !['vermelho', 'laranja', 'amarelo', 'verde', 'azul'].includes(resultadoCor) ||
        respostas.some(item =>
            !item ||
            typeof item.perguntaId !== 'string' ||
            !['sim', 'nao'].includes(item.resposta)
        )
    ) {
        return res.status(400).json({
            error: 'Dados da avaliação inválidos'
        })
    }

    let conexao

    try {
        conexao = await pool.getConnection()
        await conexao.beginTransaction()

        const [protocolos] = await conexao.query(
            `SELECT id, conteudo
             FROM protocolos_triagem
             WHERE id = ?`,
            [protocoloId]
        )

        if (protocolos.length === 0) {
            await conexao.rollback()
            return res.status(404).json({
                error: 'Protocolo não encontrado'
            })
        }

        const conteudo = protocolos[0].conteudo
        let validacao

        try {
            validacao = validarAvaliacao(
                conteudo,
                respostas,
                resultadoCor
            )
        } catch (erro) {
            await conexao.rollback()
            return res.status(400).json({
                error: 'Respostas incompatíveis com o protocolo'
            })
        }

        const snapshot = typeof conteudo === 'string'
            ? conteudo
            : JSON.stringify(conteudo)

        const versaoProtocolo = crypto
            .createHash('sha256')
            .update(snapshot)
            .digest('hex')

        // Registra avaliações com ou sem identificação.
        const [result] = await conexao.query(
            `INSERT INTO avaliacoes
             (
                Usuario_Carteira_do_SUS,
                protocolo_id,
                resultado_cor,
                versao_protocolo,
                protocolo_snapshot,
                encaminhamento
             )
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                carteiraSus,
                protocoloId,
                validacao.resultadoCor,
                versaoProtocolo,
                snapshot,
                validacao.encaminhamento
            ]
        )

        const idAvaliacao = result.insertId

        // Armazena todas as respostas na ordem apresentada.
        for (let i = 0; i < respostas.length; i++) {
            await conexao.query(
                `INSERT INTO avaliacao_respostas
                 (idAvaliacao, pergunta_id, resposta, ordem)
                 VALUES (?, ?, ?, ?)`,
                [
                    idAvaliacao,
                    respostas[i].perguntaId,
                    respostas[i].resposta,
                    i + 1
                ]
            )
        }

        await conexao.commit()

        return res.status(201).json({
            idAvaliacao,
            resultadoCor: validacao.resultadoCor,
            encaminhamento: validacao.encaminhamento,
            versaoProtocolo
        })

    } catch (erro) {
        if (conexao) {
            try {
                await conexao.rollback()
            } catch (rollbackErro) {
                console.error('Erro no rollback:', rollbackErro)
            }
        }

        return next(erro)

    } finally {
        if (conexao) conexao.release()
    }
}

module.exports = { criarAvaliacao }

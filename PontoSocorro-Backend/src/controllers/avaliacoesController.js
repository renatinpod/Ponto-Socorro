
const pool = require('../config/db')
const crypto = require('node:crypto')
const { validarAvaliacao } = require('../services/validarAvaliacao')

const {
    gerarTokenRecomendacao,
    validarToken,
    validarCriterio
} = require('../services/registrarRecomendacoes')

// Registra avaliações de usuários logados e anônimos.
async function criarAvaliacao(req, res, next) {
    const { protocoloId, respostas, resultadoCor } = req.body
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

        const { token, hash } = gerarTokenRecomendacao()

        const [result] = await conexao.query(
            `INSERT INTO avaliacoes
             (
                Usuario_Carteira_do_SUS,
                protocolo_id,
                resultado_cor,
                versao_protocolo,
                protocolo_snapshot,
                encaminhamento,
                token_recomendacao_hash
             )
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                carteiraSus,
                protocoloId,
                validacao.resultadoCor,
                versaoProtocolo,
                snapshot,
                validacao.encaminhamento,
                hash
            ]
        )

        const idAvaliacao = result.insertId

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
            versaoProtocolo,
            tokenRecomendacao: token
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

// Registra as unidades apresentadas após a avaliação.
async function registrarRecomendacoes(req, res, next) {
    const idAvaliacao = Number(req.params.idAvaliacao)
    const { tokenRecomendacao, unidades } = req.body
    const carteiraSus = req.usuario?.carteiraDoSus ?? null

    if (
        !Number.isSafeInteger(idAvaliacao) ||
        idAvaliacao <= 0 ||
        typeof tokenRecomendacao !== 'string' ||
        !Array.isArray(unidades) ||
        unidades.length === 0 ||
        unidades.length > 2 ||
        unidades.some(unidade =>
            !unidade ||
            typeof unidade.cnes !== 'string' ||
            !/^\d{7}$/.test(unidade.cnes) ||
            typeof unidade.criterio !== 'string'
        )
    ) {
        return res.status(400).json({
            error: 'Dados das recomendações inválidos'
        })
    }

    const criterios = unidades.map(unidade => unidade.criterio)

    if (new Set(criterios).size !== criterios.length) {
        return res.status(400).json({
            error: 'Critérios de recomendação duplicados'
        })
    }

    let conexao

    try {
        conexao = await pool.getConnection()
        await conexao.beginTransaction()

        const [avaliacoes] = await conexao.query(
            `SELECT
                idAvaliacao,
                Usuario_Carteira_do_SUS,
                encaminhamento,
                token_recomendacao_hash
             FROM avaliacoes
             WHERE idAvaliacao = ?
             FOR UPDATE`,
            [idAvaliacao]
        )

        const avaliacao = avaliacoes[0]

        if (
            !avaliacao ||
            !validarToken(
                tokenRecomendacao,
                avaliacao.token_recomendacao_hash
            ) ||
            (
                avaliacao.Usuario_Carteira_do_SUS !== null &&
                avaliacao.Usuario_Carteira_do_SUS !== carteiraSus
            )
        ) {
            await conexao.rollback()

            return res.status(403).json({
                error: 'Recomendação não autorizada'
            })
        }

        const usuarioIdentificado =
            avaliacao.Usuario_Carteira_do_SUS !== null

        const [existentes] = await conexao.query(
            `SELECT unidade_cnes, criterio_recomendacao
             FROM avaliacao_recomendacoes
             WHERE idAvaliacao = ?`,
            [idAvaliacao]
        )

        for (const unidade of unidades) {
            if (!validarCriterio(
                unidade.criterio,
                avaliacao.encaminhamento,
                usuarioIdentificado
            )) {
                await conexao.rollback()

                return res.status(400).json({
                    error: 'Critério incompatível com a avaliação'
                })
            }

            const existente = existentes.find(
                item => item.criterio_recomendacao === unidade.criterio
            )

            if (existente) {
                if (existente.unidade_cnes === unidade.cnes) {
                    continue
                }

                await conexao.rollback()

                return res.status(409).json({
                    error: 'Recomendação já registrada para este critério'
                })
            }

            const [estabelecimentos] = await conexao.query(
                `SELECT CNES, Nome, Tipo
                 FROM Estabelecimento_de_saude
                 WHERE CNES = ?`,
                [unidade.cnes]
            )

            if (estabelecimentos.length === 0) {
                await conexao.rollback()

                return res.status(404).json({
                    error: 'Unidade de saúde não encontrada'
                })
            }

            const estabelecimento = estabelecimentos[0]

                const tipoEsperado =
                avaliacao.encaminhamento === 'emergencia'
                    ? 'hospital'
                    : 'unidade básica de saúde'

            const tipoUnidade = String(estabelecimento.Tipo)
                .trim()
                .toLowerCase()

            if (tipoUnidade !== tipoEsperado) {
                await conexao.rollback()

                return res.status(400).json({
                    error: 'Tipo de unidade incompatível com a avaliação'
                })
            }

            await conexao.query(
                `INSERT INTO avaliacao_recomendacoes
                 (
                    idAvaliacao,
                    unidade_cnes,
                    unidade_nome,
                    criterio_recomendacao
                 )
                 VALUES (?, ?, ?, ?)`,
                [
                    idAvaliacao,
                    estabelecimento.CNES,
                    estabelecimento.Nome,
                    unidade.criterio
                ]
            )
        }

        await conexao.commit()

        return res.status(200).json({
            mensagem: 'Recomendações registradas com sucesso',
            idAvaliacao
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

module.exports = {
    criarAvaliacao,
    registrarRecomendacoes
}

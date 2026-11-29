const pool = require('../config/db')

function calcularStatusAberto(horario) {
    if (!horario || typeof horario !== 'string') {
        return null
    }

    const horarioNormalizado = horario
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()

    // Unidades com atendimento 24 horas.
    if (/\b24\s*horas\b/.test(horarioNormalizado)) {
        return true
    }

    // Obtém a data e a hora no fuso horário de Brasília.
    const partes = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Sao_Paulo',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    }).formatToParts(new Date())

    const diaSemana = partes.find(
        (parte) => parte.type === 'weekday'
    ).value

    const hora = Number(
        partes.find((parte) => parte.type === 'hour').value
    )

    const minuto = Number(
        partes.find((parte) => parte.type === 'minute').value
    )

    const minutosAtuais = hora * 60 + minuto

    // Identifica os dias de funcionamento cadastrados.
    if (/segunda(?:-feira)?\s+a\s+sexta/.test(horarioNormalizado)) {
        if (diaSemana === 'Sat' || diaSemana === 'Sun') {
            return false
        }
    } else if (!horarioNormalizado.includes('todos os dias')) {
        return null
    }

    // Identifica os horários de abertura e fechamento.
    const match = horarioNormalizado.match(
        /(\d{1,2}):(\d{2})\s*(?:as|a|-)\s*(\d{1,2}):(\d{2})/
    )

    if (!match) {
        return null
    }

    const [, hIni, mIni, hFim, mFim] = match

    if (
        Number(hIni) > 23 ||
        Number(hFim) > 23 ||
        Number(mIni) > 59 ||
        Number(mFim) > 59
    ) {
        return null
    }

    const inicio = Number(hIni) * 60 + Number(mIni)
    const fim = Number(hFim) * 60 + Number(mFim)

    if (fim <= inicio) {
        return null
    }

    return minutosAtuais >= inicio && minutosAtuais < fim
}

async function buscarEstabelecimentoPorCnes(req, res, next) {
    try {
        const { cnes } = req.params

        const [estabelecimentos] = await pool.query(
            `SELECT es.CNES, es.Tipo, es.Nome, es.Horario_de_atendimento, es.Telefone,
                    es.Latitude, es.Longitude,
                    e.Rua, e.Numero, e.Bairro, e.CEP, e.Municipio, e.Complemento
             FROM Estabelecimento_de_saude es
             JOIN Endereco e ON e.idEndereco = es.idEndereco
             WHERE es.CNES = ?`,
            [cnes]
        )

        if (estabelecimentos.length === 0) {
            return res.status(404).json({
                error: 'Unidade de saúde não encontrada'
            })
        }

        const estabelecimento = estabelecimentos[0]

        const [servicos] = await pool.query(
            `SELECT s.nome_servico
             FROM estabelecimento_servicos es_s
             JOIN servicos s ON s.idServico = es_s.idServico
             WHERE es_s.Estabelecimento_de_saude_CNES = ?`,
            [cnes]
        )

        const [equipamentos] = await pool.query(
            `SELECT eq.nome_equipmento
             FROM estabelecimento_equipamentos ee
             JOIN equipamentos eq ON eq.idEquipamento = ee.idEquipamento
             WHERE ee.Estabelecimento_de_saude_CNES = ?`,
            [cnes]
        )

        res.json({
            cnes: estabelecimento.CNES,
            tipo: estabelecimento.Tipo,
            nome: estabelecimento.Nome,
            horarioDeAtendimento: estabelecimento.Horario_de_atendimento,
            telefone: estabelecimento.Telefone,

            aberto: calcularStatusAberto(
                estabelecimento.Horario_de_atendimento
            ),

            coordenadas:
                estabelecimento.Latitude == null ||
                estabelecimento.Longitude == null
                    ? null
                    : {
                        latitude: Number(estabelecimento.Latitude),
                        longitude: Number(estabelecimento.Longitude)
                    },

            endereco: {
                rua: estabelecimento.Rua,
                numero: estabelecimento.Numero,
                bairro: estabelecimento.Bairro,
                cep: estabelecimento.CEP,
                municipio: estabelecimento.Municipio,
                complemento: estabelecimento.Complemento,
            },

            servicos: servicos.map((s) => s.nome_servico),
            equipamentos: equipamentos.map((eq) => eq.nome_equipmento),
        })
    } catch (error) {
        next(error)
    }
}

async function listarEstabelecimentos(req, res, next) {
    try {
        const tipo = req.query.tipo

        if (tipo && tipo !== 'ubs' && tipo !== 'hospital') {
            return res.status(400).json({
                error: 'Tipo de unidade inválido'
            })
        }

        const filtro = tipo === 'ubs'
            ? 'WHERE es.Tipo = ?'
            : tipo === 'hospital' ? 'WHERE es.Tipo = ?' : ''

        const parametros = tipo === 'ubs'
            ? ['Unidade Básica de Saúde']
            : tipo === 'hospital' ? ['Hospital'] : []

        const [rows] = await pool.query(
            `SELECT es.CNES, es.Tipo, es.Nome, es.Horario_de_atendimento, es.Telefone,
                    es.Latitude, es.Longitude,
                    e.Rua, e.Numero, e.Bairro, e.CEP, e.Municipio, e.Complemento
             FROM Estabelecimento_de_saude es
             JOIN Endereco e ON e.idEndereco = es.idEndereco
             ${filtro}
             ORDER BY es.Nome`,
            parametros
        )

        res.json(rows.map((row) => ({
            cnes: row.CNES,
            tipo: row.Tipo,
            nome: row.Nome,
            horarioDeAtendimento: row.Horario_de_atendimento,
            telefone: row.Telefone,

            aberto: calcularStatusAberto(
                row.Horario_de_atendimento
            ),

            coordenadas:
                row.Latitude == null || row.Longitude == null
                    ? null
                    : {
                        latitude: Number(row.Latitude),
                        longitude: Number(row.Longitude)
                    },

            endereco: {
                rua: row.Rua,
                numero: row.Numero,
                bairro: row.Bairro,
                cep: row.CEP,
                municipio: row.Municipio,
                complemento: row.Complemento,
            },
        })))
    } catch (error) {
        next(error)
    }
}

module.exports = {
    buscarEstabelecimentoPorCnes,
    listarEstabelecimentos
}

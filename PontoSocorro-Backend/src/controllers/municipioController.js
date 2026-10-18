const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const pool = require('../config/db')

const TIPOS_VALIDOS = ['Unidade Básica de Saúde', 'Hospital']

const apenasDigitos = (valor) => String(valor ?? '').replace(/\D/g, '')
const texto = (valor) => String(valor ?? '').trim()

function lerCoordenada(valor, limite) {
    if (valor === undefined || valor === null || valor === '') return null
    const numero = Number(String(valor).replace(',', '.'))
    if (!Number.isFinite(numero) || Math.abs(numero) > limite) return undefined
    return numero
}

function validarUnidade(body) {
    const {
        cnes, tipo, nome, horarioDeAtendimento, telefone, latitude, longitude,
        endereco = {}, servicos = [], equipamentos = [],
    } = body || {}

    if (apenasDigitos(cnes).length !== 7) return { erro: 'O CNES deve ter 7 dígitos' }
    if (!TIPOS_VALIDOS.includes(tipo)) return { erro: 'Tipo de unidade inválido' }
    if (!texto(nome)) return { erro: 'Informe o nome da unidade' }

    const { rua, numero, bairro, cep, complemento } = endereco || {}
    if (!texto(rua) || !texto(numero) || !texto(bairro) || apenasDigitos(cep).length !== 8) {
        return { erro: 'Preencha rua, número, bairro e um CEP válido' }
    }

    const lat = lerCoordenada(latitude, 90)
    const lng = lerCoordenada(longitude, 180)
    if (lat === undefined || lng === undefined || (lat === null) !== (lng === null)) {
        return { erro: 'Informe latitude e longitude válidas, ou deixe as duas em branco' }
    }

    const listaIds = (lista) => Array.isArray(lista) ? [...new Set(lista.map(Number))] : null
    const servicoIds = listaIds(servicos)
    const equipamentoIds = listaIds(equipamentos)
    if (!servicoIds || !equipamentoIds ||
        [...servicoIds, ...equipamentoIds].some((id) => !Number.isInteger(id) || id <= 0)) {
        return { erro: 'Lista de serviços ou equipamentos inválida' }
    }

    const dados = {
        cnes: apenasDigitos(cnes),
        tipo,
        nome: texto(nome),
        horario: texto(horarioDeAtendimento) || null,
        telefone: texto(telefone) || null,
        lat, lng,
        rua: texto(rua),
        numero: texto(numero),
        bairro: texto(bairro),
        cep: apenasDigitos(cep),
        complemento: texto(complemento) || null,
        servicoIds, equipamentoIds,
    }

    const limites = { nome: 100, horario: 100, telefone: 15, rua: 100, numero: 10, bairro: 60, complemento: 100 }
    for (const [campo, max] of Object.entries(limites)) {
        if ((dados[campo] || '').length > max) {
            return { erro: `O campo "${campo}" passa de ${max} caracteres` }
        }
    }

    return { dados }
}

async function gravarVinculos(conn, cnes, servicoIds, equipamentoIds) {
    await conn.query('DELETE FROM estabelecimento_servicos WHERE Estabelecimento_de_saude_CNES = ?', [cnes])
    await conn.query('DELETE FROM estabelecimento_equipamentos WHERE Estabelecimento_de_saude_CNES = ?', [cnes])
    if (servicoIds.length) {
        await conn.query(
            `INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico)
             SELECT ?, idServico FROM servicos WHERE idServico IN (?)`,
            [cnes, servicoIds]
        )
    }
    if (equipamentoIds.length) {
        await conn.query(
            `INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento)
             SELECT ?, idEquipamento FROM equipamentos WHERE idEquipamento IN (?)`,
            [cnes, equipamentoIds]
        )
    }
}

const SQL_UNIDADE = `
    SELECT es.CNES, es.Tipo, es.Nome, es.Horario_de_atendimento, es.Telefone,
           es.Latitude, es.Longitude,
           e.Rua, e.Numero, e.Bairro, e.CEP, e.Complemento
    FROM Estabelecimento_de_saude es
    JOIN Endereco e ON e.idEndereco = es.idEndereco
    WHERE es.idMunicipio = ?`

function formatarUnidade(row) {
    return {
        cnes: row.CNES,
        tipo: row.Tipo,
        nome: row.Nome,
        horarioDeAtendimento: row.Horario_de_atendimento,
        telefone: row.Telefone,
        latitude: row.Latitude == null ? null : Number(row.Latitude),
        longitude: row.Longitude == null ? null : Number(row.Longitude),
        endereco: {
            rua: row.Rua,
            numero: row.Numero,
            bairro: row.Bairro,
            cep: row.CEP,
            complemento: row.Complemento,
        },
    }
}

async function login(req, res, next) {
    try {
        const codigo = apenasDigitos(req.body?.codigoIbge)
        const senha = req.body?.senha

        if (codigo.length !== 7 || !senha) {
            return res.status(400).json({ error: 'Informe o código IBGE e a senha' })
        }

        const [rows] = await pool.query('SELECT * FROM Municipio WHERE Codigo_IBGE = ?', [codigo])
        const municipio = rows[0]

        if (!municipio || !(await bcrypt.compare(senha, municipio.Senha))) {
            return res.status(401).json({ error: 'Código do município ou senha incorretos' })
        }

        const token = jwt.sign(
            { papel: 'municipio', idMunicipio: municipio.idMunicipio },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        )

        res.json({
            token,
            municipio: { id: municipio.idMunicipio, nome: municipio.Nome, uf: municipio.UF },
        })
    } catch (error) {
        next(error)
    }
}

async function listarCatalogo(req, res, next) {
    try {
        const [servicos] = await pool.query(
            'SELECT idServico AS id, nome_servico AS nome FROM servicos ORDER BY nome_servico')
        const [equipamentos] = await pool.query(
            'SELECT idEquipamento AS id, nome_equipmento AS nome FROM equipamentos ORDER BY nome_equipmento')
        res.json({ servicos, equipamentos })
    } catch (error) {
        next(error)
    }
}

async function listarUnidades(req, res, next) {
    try {
        const [rows] = await pool.query(`${SQL_UNIDADE} ORDER BY es.Nome`, [req.municipio.idMunicipio])
        res.json(rows.map(formatarUnidade))
    } catch (error) {
        next(error)
    }
}

async function obterUnidade(req, res, next) {
    try {
        const cnes = apenasDigitos(req.params.cnes)
        const [rows] = await pool.query(`${SQL_UNIDADE} AND es.CNES = ?`, [req.municipio.idMunicipio, cnes])
        if (!rows.length) return res.status(404).json({ error: 'Unidade não encontrada' })

        const [servicos] = await pool.query(
            'SELECT idServico FROM estabelecimento_servicos WHERE Estabelecimento_de_saude_CNES = ?', [cnes])
        const [equipamentos] = await pool.query(
            'SELECT idEquipamento FROM estabelecimento_equipamentos WHERE Estabelecimento_de_saude_CNES = ?', [cnes])

        res.json({
            ...formatarUnidade(rows[0]),
            servicos: servicos.map((s) => s.idServico),
            equipamentos: equipamentos.map((e) => e.idEquipamento),
        })
    } catch (error) {
        next(error)
    }
}

async function criarUnidade(req, res, next) {
    const { erro, dados } = validarUnidade(req.body)
    if (erro) return res.status(400).json({ error: erro })

    const conn = await pool.getConnection()
    try {
        const [[municipio]] = await conn.query(
            'SELECT Nome FROM Municipio WHERE idMunicipio = ?', [req.municipio.idMunicipio])
        if (!municipio) return res.status(401).json({ error: 'Município não encontrado' })

        await conn.beginTransaction()

        const [endereco] = await conn.query(
            `INSERT INTO Endereco (Rua, Numero, Bairro, CEP, Municipio, Complemento)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [dados.rua, dados.numero, dados.bairro, dados.cep, municipio.Nome, dados.complemento]
        )

        await conn.query(
            `INSERT INTO Estabelecimento_de_saude
                (CNES, Tipo, Nome, Horario_de_atendimento, Telefone, Latitude, Longitude, idEndereco, idMunicipio)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [dados.cnes, dados.tipo, dados.nome, dados.horario, dados.telefone,
                dados.lat, dados.lng, endereco.insertId, req.municipio.idMunicipio]
        )

        await gravarVinculos(conn, dados.cnes, dados.servicoIds, dados.equipamentoIds)
        await conn.commit()
        res.status(201).json({ cnes: dados.cnes })
    } catch (error) {
        await conn.rollback()
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Já existe uma unidade com esse CNES' })
        }
        next(error)
    } finally {
        conn.release()
    }
}

async function atualizarUnidade(req, res, next) {
    const cnes = apenasDigitos(req.params.cnes)
    const { erro, dados } = validarUnidade({ ...req.body, cnes })
    if (erro) return res.status(400).json({ error: erro })

    const conn = await pool.getConnection()
    try {
        const [rows] = await conn.query(
            'SELECT idEndereco FROM Estabelecimento_de_saude WHERE CNES = ? AND idMunicipio = ?',
            [cnes, req.municipio.idMunicipio]
        )
        if (!rows.length) return res.status(404).json({ error: 'Unidade não encontrada' })

        await conn.beginTransaction()

        await conn.query(
            'UPDATE Endereco SET Rua = ?, Numero = ?, Bairro = ?, CEP = ?, Complemento = ? WHERE idEndereco = ?',
            [dados.rua, dados.numero, dados.bairro, dados.cep, dados.complemento, rows[0].idEndereco]
        )

        await conn.query(
            `UPDATE Estabelecimento_de_saude
             SET Tipo = ?, Nome = ?, Horario_de_atendimento = ?, Telefone = ?, Latitude = ?, Longitude = ?
             WHERE CNES = ?`,
            [dados.tipo, dados.nome, dados.horario, dados.telefone, dados.lat, dados.lng, cnes]
        )

        await gravarVinculos(conn, cnes, dados.servicoIds, dados.equipamentoIds)
        await conn.commit()
        res.json({ cnes })
    } catch (error) {
        await conn.rollback()
        next(error)
    } finally {
        conn.release()
    }
}

async function excluirUnidade(req, res, next) {
    try {
        const cnes = apenasDigitos(req.params.cnes)
        const [rows] = await pool.query(
            'SELECT idEndereco FROM Estabelecimento_de_saude WHERE CNES = ? AND idMunicipio = ?',
            [cnes, req.municipio.idMunicipio]
        )
        if (!rows.length) return res.status(404).json({ error: 'Unidade não encontrada' })

        await pool.query('DELETE FROM Endereco WHERE idEndereco = ?', [rows[0].idEndereco])
        res.status(204).end()
    } catch (error) {
        next(error)
    }
}

module.exports = {
    login, listarCatalogo, listarUnidades, obterUnidade,
    criarUnidade, atualizarUnidade, excluirUnidade,
}
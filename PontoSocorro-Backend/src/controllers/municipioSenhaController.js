const bcrypt = require('bcrypt')
const crypto = require('crypto')
const pool = require('../config/db')
const { enviarEmailRedefinicaoMunicipio } = require('../services/mailService')

const apenasDigitos = (valor) => String(valor ?? '').replace(/\D/g, '')

function hashToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex')
}

function validarForcaSenha(valor) {
    const senha = String(valor || '')

    if (senha.length < 8) return 'A senha deve ter no mínimo 8 caracteres'
    if (!/[A-Z]/.test(senha)) return 'A senha deve conter ao menos uma letra maiúscula'
    if (!/[!@#$%^&*(),.?":{}|<>_\-+=/\\[\]~`;']/.test(senha)) {
        return 'A senha deve conter ao menos um caractere especial'
    }
    return null
}

async function esqueciSenha(req, res) {
    const resposta = {
        message: 'Se o município estiver cadastrado e tiver um e-mail configurado, enviaremos um link para redefinir a senha.'
    }

    const codigo = apenasDigitos(req.body?.codigoIbge)

    if (codigo.length !== 7) {
        return res.status(400).json({ error: 'Informe o código IBGE do município' })
    }

    try {
        const [rows] = await pool.query(
            'SELECT idMunicipio, Nome, Email FROM Municipio WHERE Codigo_IBGE = ?',
            [codigo]
        )

        const municipio = rows[0]

        if (!municipio || !municipio.Email) return res.json(resposta)

        const [recentes] = await pool.query(
            `SELECT id FROM recuperacao_senha_municipio
             WHERE idMunicipio = ? AND Criado_Em > DATE_SUB(NOW(), INTERVAL 1 MINUTE)`,
            [municipio.idMunicipio]
        )

        if (recentes.length > 0) return res.json(resposta)

        await pool.query(
            `UPDATE recuperacao_senha_municipio SET Usado_Em = NOW()
             WHERE idMunicipio = ? AND Usado_Em IS NULL`,
            [municipio.idMunicipio]
        )

        const token = crypto.randomBytes(32).toString('hex')

        await pool.query(
            `INSERT INTO recuperacao_senha_municipio (idMunicipio, Token_Hash, Expira_Em)
             VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))`,
            [municipio.idMunicipio, hashToken(token)]
        )

        const link = `${process.env.APP_URL}/municipio/redefinir-senha?token=${token}`

        await enviarEmailRedefinicaoMunicipio(municipio.Email, municipio.Nome, link)

        return res.json(resposta)

    } catch (error) {
        console.error('Erro em esqueciSenha (município):', error)
        return res.json(resposta)
    }
}

async function redefinirSenha(req, res) {
    const { token, novaSenha, confirmacaoSenha } = req.body || {}

    if (!token || !novaSenha || !confirmacaoSenha) {
        return res.status(400).json({ error: 'Preencha todos os campos' })
    }

    if (novaSenha !== confirmacaoSenha) {
        return res.status(400).json({ error: 'As senhas não coincidem' })
    }

    const erroSenha = validarForcaSenha(novaSenha)

    if (erroSenha) {
        return res.status(400).json({ error: erroSenha })
    }

    let connection

    try {
        connection = await pool.getConnection()
        await connection.beginTransaction()

        const [rows] = await connection.query(
            `SELECT id, idMunicipio FROM recuperacao_senha_municipio
             WHERE Token_Hash = ? AND Usado_Em IS NULL AND Expira_Em > NOW()
             FOR UPDATE`,
            [hashToken(String(token))]
        )

        if (rows.length === 0) {
            await connection.rollback()
            return res.status(400).json({ error: 'Link inválido ou expirado' })
        }

        const idMunicipio = rows[0].idMunicipio
        const senhaHash = await bcrypt.hash(novaSenha, 10)

        await connection.query(
            'UPDATE Municipio SET Senha = ? WHERE idMunicipio = ?',
            [senhaHash, idMunicipio]
        )

        await connection.query(
            `UPDATE recuperacao_senha_municipio SET Usado_Em = NOW()
             WHERE idMunicipio = ? AND Usado_Em IS NULL`,
            [idMunicipio]
        )

        await connection.commit()

        return res.json({ message: 'Senha redefinida com sucesso' })

    } catch (error) {
        if (connection) await connection.rollback()
        console.error('Erro em redefinirSenha (município):', error)
        return res.status(500).json({ error: 'Erro ao redefinir a senha' })
    } finally {
        if (connection) connection.release()
    }
}

async function alterarSenha(req, res, next) {
    try {
        const { senhaAtual, novaSenha, confirmacaoSenha } = req.body || {}

        if (!senhaAtual || !novaSenha || !confirmacaoSenha) {
            return res.status(400).json({ error: 'Preencha todos os campos' })
        }

        if (novaSenha !== confirmacaoSenha) {
            return res.status(400).json({ error: 'As senhas não coincidem' })
        }

        const erroSenha = validarForcaSenha(novaSenha)

        if (erroSenha) {
            return res.status(400).json({ error: erroSenha })
        }

        const [rows] = await pool.query(
            'SELECT Senha FROM Municipio WHERE idMunicipio = ?',
            [req.municipio.idMunicipio]
        )

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Município não encontrado' })
        }

        const senhaAtualValida = await bcrypt.compare(senhaAtual, rows[0].Senha)

        if (!senhaAtualValida) {
            return res.status(401).json({ error: 'Senha atual incorreta' })
        }

        if (senhaAtual === novaSenha) {
            return res.status(400).json({ error: 'A nova senha deve ser diferente da atual' })
        }

        const senhaHash = await bcrypt.hash(novaSenha, 10)

        await pool.query(
            'UPDATE Municipio SET Senha = ? WHERE idMunicipio = ?',
            [senhaHash, req.municipio.idMunicipio]
        )

        res.json({ message: 'Senha alterada com sucesso' })
    } catch (error) {
        next(error)
    }
}

module.exports = { esqueciSenha, redefinirSenha, alterarSenha }
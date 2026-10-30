const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const pool = require('../config/db')
const { enviarEmailRedefinicao } = require('../services/mailService')

const VERSAO_TERMOS = 'v00.00.01'
const VERSAO_PRIVACIDADE = 'v00.00.01'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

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

function validarCPF(cpf) {
    const cpfLimpo = String(cpf).replace(/\D/g, '')

    if (cpfLimpo.length !== 11) return false
    if (/^(\d)\1{10}$/.test(cpfLimpo)) return false

    let soma = 0

    for (let i = 0; i < 9; i++) {
        soma += parseInt(cpfLimpo[i]) * (10 - i)
    }

    let resto = 11 - (soma % 11)
    const digito1 = resto >= 10 ? 0 : resto

    if (digito1 !== parseInt(cpfLimpo[9])) return false

    soma = 0

    for (let i = 0; i < 10; i++) {
        soma += parseInt(cpfLimpo[i]) * (11 - i)
    }

    resto = 11 - (soma % 11)
    const digito2 = resto >= 10 ? 0 : resto

    if (digito2 !== parseInt(cpfLimpo[10])) return false

    return true
}

async function register(req, res) {
    const {
        carteiraDoSus,
        cpf,
        nome,
        email,
        senha,
        confirmacaoSenha,
        sintoma,
        cep,
        numero,
        rua,
        bairro,
        municipio,
        complemento,
        aceitouTermos,
    } = req.body

    if (
        !carteiraDoSus ||
        !cpf ||
        !nome ||
        !senha ||
        !confirmacaoSenha ||
        !cep ||
        !numero ||
        !rua ||
        !bairro ||
        !municipio
    ) {
        return res.status(400).json({
            error: 'Preencha todos os campos obrigatórios'
        })
    }

    const emailLimpo = String(email || '').trim().toLowerCase()

    if (!EMAIL_REGEX.test(emailLimpo)) {
        return res.status(400).json({
            error: 'Informe um e-mail válido'
        })
    }

    if (aceitouTermos !== true) {
        return res.status(400).json({
            error: 'É necessário aceitar os Termos de Uso e a Política de Privacidade'
        })
    }

    const cpfLimpo = String(cpf).replace(/\D/g, '')

    if (!validarCPF(cpfLimpo)) {
        return res.status(400).json({
            error: 'CPF inválido'
        })
    }

    if (senha !== confirmacaoSenha) {
        return res.status(400).json({
            error: 'As senhas não coincidem'
        })
    }

    let connection

    try {
        connection = await pool.getConnection()
        await connection.beginTransaction()

        const [enderecoResult] = await connection.query(
            `INSERT INTO Endereco
            (Rua, Numero, Bairro, CEP, Municipio, Complemento)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                rua,
                numero,
                bairro,
                String(cep).replace(/\D/g, ''),
                municipio,
                complemento || null
            ]
        )

        const idEndereco = enderecoResult.insertId
        const senhaHash = await bcrypt.hash(senha, 10)

        await connection.query(
            `INSERT INTO Usuario
            (
                Carteira_do_SUS,
                CPF,
                Nome,
                Email,
                Senha,
                Sintoma,
                idEndereco,
                Aceite_Termos_Em,
                Versao_Termos,
                Versao_Privacidade
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, ?, ?)`,
            [
                carteiraDoSus,
                cpfLimpo,
                nome,
                emailLimpo,
                senhaHash,
                sintoma || null,
                idEndereco,
                VERSAO_TERMOS,
                VERSAO_PRIVACIDADE
            ]
        )

        await connection.commit()

        return res.status(201).json({
            message: 'Usuário cadastrado com sucesso'
        })

    } catch (error) {
        if (connection) {
            await connection.rollback()
        }

        console.error(error)

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                error: 'Carteira do SUS, CPF ou e-mail já cadastrados'
            })
        }

        return res.status(500).json({
            error: 'Erro ao cadastrar usuário'
        })

    } finally {
        if (connection) {
            connection.release()
        }
    }
}

async function login(req, res) {
    const {
        identificador,
        carteiraDoSus,
        cpf,
        senha
    } = req.body

    const valorBruto = identificador || carteiraDoSus || cpf

    if (!valorBruto || !senha) {
        return res.status(400).json({
            error: 'Informe o CPF ou a carteira do SUS, e a senha'
        })
    }

    const apenasNumeros = String(valorBruto).replace(/\D/g, '')

    try {
        let campo

        if (apenasNumeros.length === 11) {
            campo = 'CPF'
        } else if (apenasNumeros.length === 15) {
            campo = 'Carteira_do_SUS'
        } else {
            return res.status(400).json({
                error: 'CPF ou carteira do SUS inválidos'
            })
        }

        const [rows] = await pool.query(
            `SELECT * FROM Usuario WHERE ${campo} = ?`,
            [apenasNumeros]
        )

        if (rows.length === 0) {
            return res.status(401).json({
                error: 'Usuário não encontrado'
            })
        }

        const usuario = rows[0]

        const senhaValida = await bcrypt.compare(
            senha,
            usuario.Senha
        )

        if (!senhaValida) {
            return res.status(401).json({
                error: 'Senha incorreta'
            })
        }

        const token = jwt.sign(
            {
                carteiraDoSus: usuario.Carteira_do_SUS
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '7d'
            }
        )

        return res.json({
            message: 'Login realizado com sucesso',
            token,
            usuario: {
                carteiraDoSus: usuario.Carteira_do_SUS,
                nome: usuario.Nome
            }
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            error: 'Erro ao fazer login'
        })
    }
}

async function esqueciSenha(req, res) {
    const resposta = {
        message: 'Se o e-mail estiver cadastrado, você receberá um link para redefinir a senha.'
    }

    const email = String(req.body.email || '').trim().toLowerCase()

    if (!EMAIL_REGEX.test(email)) {
        return res.status(400).json({ error: 'Informe um e-mail válido' })
    }

    try {
        const [rows] = await pool.query(
            'SELECT Carteira_do_SUS, Nome FROM Usuario WHERE Email = ?',
            [email]
        )

        if (rows.length === 0) return res.json(resposta)

        const usuario = rows[0]

        const [recentes] = await pool.query(
            `SELECT id FROM recuperacao_senha
             WHERE Carteira_do_SUS = ? AND Criado_Em > DATE_SUB(NOW(), INTERVAL 1 MINUTE)`,
            [usuario.Carteira_do_SUS]
        )

        if (recentes.length > 0) return res.json(resposta)

        await pool.query(
            `UPDATE recuperacao_senha SET Usado_Em = NOW()
             WHERE Carteira_do_SUS = ? AND Usado_Em IS NULL`,
            [usuario.Carteira_do_SUS]
        )

        const token = crypto.randomBytes(32).toString('hex')

        await pool.query(
            `INSERT INTO recuperacao_senha (Carteira_do_SUS, Token_Hash, Expira_Em)
             VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))`,
            [usuario.Carteira_do_SUS, hashToken(token)]
        )

        const link = `${process.env.APP_URL}/redefinir-senha?token=${token}`

        await enviarEmailRedefinicao(email, usuario.Nome, link)

        return res.json(resposta)

    } catch (error) {
        console.error('Erro em esqueciSenha:', error)
        return res.json(resposta)
    }
}

async function redefinirSenha(req, res) {
    const { token, novaSenha, confirmacaoSenha } = req.body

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
            `SELECT id, Carteira_do_SUS FROM recuperacao_senha
             WHERE Token_Hash = ? AND Usado_Em IS NULL AND Expira_Em > NOW()
             FOR UPDATE`,
            [hashToken(String(token))]
        )

        if (rows.length === 0) {
            await connection.rollback()
            return res.status(400).json({ error: 'Link inválido ou expirado' })
        }

        const carteira = rows[0].Carteira_do_SUS
        const senhaHash = await bcrypt.hash(novaSenha, 10)

        await connection.query(
            'UPDATE Usuario SET Senha = ? WHERE Carteira_do_SUS = ?',
            [senhaHash, carteira]
        )

        await connection.query(
            `UPDATE recuperacao_senha SET Usado_Em = NOW()
             WHERE Carteira_do_SUS = ? AND Usado_Em IS NULL`,
            [carteira]
        )

        await connection.commit()

        return res.json({ message: 'Senha redefinida com sucesso' })

    } catch (error) {
        if (connection) await connection.rollback()
        console.error('Erro em redefinirSenha:', error)
        return res.status(500).json({ error: 'Erro ao redefinir a senha' })
    } finally {
        if (connection) connection.release()
    }
}

module.exports = {
    register,
    login,
    esqueciSenha,
    redefinirSenha
}
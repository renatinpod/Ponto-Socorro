
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const pool = require('../config/db')

const VERSAO_TERMOS = 'v00.00.01'
const VERSAO_PRIVACIDADE = 'v00.00.01'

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
                Senha,
                Sintoma,
                idEndereco,
                Aceite_Termos_Em,
                Versao_Termos,
                Versao_Privacidade
            )
            VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, ?, ?)`,
            [
                carteiraDoSus,
                cpfLimpo,
                nome,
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
                error: 'Carteira do SUS ou CPF já cadastrados'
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

module.exports = {
    register,
    login
}

const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const pool = require('../config/db')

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
    } = req.body

    if (!carteiraDoSus || !cpf || !nome || !senha || !confirmacaoSenha || !cep || !numero || !rua || !bairro || !municipio) {
        return res.status(400).json({ error: 'Preencha todos os campos obrigatórios' })
    }

    if (senha !== confirmacaoSenha) {
        return res.status(400).json({ error: 'As senhas não coincidem' })
    }

    const connection = await pool.getConnection()

    try {
        await connection.beginTransaction()

        const [enderecoResult] = await connection.query(
            'INSERT INTO Endereco (Rua, Numero, Bairro, CEP, Municipio, Complemento) VALUES (?, ?, ?, ?, ?, ?)',
            [rua, numero, bairro, cep.replace(/\D/g, ''), municipio, complemento || null]
        )

        const idEndereco = enderecoResult.insertId
        const senhaHash = await bcrypt.hash(senha, 10)

        await connection.query(
            'INSERT INTO Usuario (Carteira_do_SUS, CPF, Nome, Senha, Sintoma, idEndereco) VALUES (?, ?, ?, ?, ?, ?)',
            [carteiraDoSus, cpf, nome, senhaHash, sintoma || null, idEndereco]
        )

        await connection.commit()
        res.status(201).json({ message: 'Usuário cadastrado com sucesso' })
    } catch (error) {
        await connection.rollback()
        console.error(error)

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Carteira do SUS ou CPF já cadastrados' })
        }

        res.status(500).json({ error: 'Erro ao cadastrar usuário' })
    } finally {
        connection.release()
    }
}

async function login(req, res) {
    const { carteiraDoSus, senha } = req.body

    if (!carteiraDoSus || !senha) {
        return res.status(400).json({ error: 'Informe a carteira do SUS e a senha' })
    }

    try {
        const [rows] = await pool.query(
            'SELECT * FROM Usuario WHERE Carteira_do_SUS = ?',
            [carteiraDoSus]
        )

        if (rows.length === 0) {
            return res.status(401).json({ error: 'Usuário não encontrado' })
        }

        const usuario = rows[0]
        const senhaValida = await bcrypt.compare(senha, usuario.Senha)

        if (!senhaValida) {
            return res.status(401).json({ error: 'Senha incorreta' })
        }

        const token = jwt.sign(
            { carteiraDoSus: usuario.Carteira_do_SUS },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        )

        res.json({
            message: 'Login realizado com sucesso',
            token,
            usuario: {
                carteiraDoSus: usuario.Carteira_do_SUS,
                nome: usuario.Nome,
            },
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Erro ao fazer login' })
    }
}

module.exports = { register, login }
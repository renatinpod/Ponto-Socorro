const bcrypt = require('bcrypt')
const pool = require('../config/db')

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

async function buscarPerfil(req, res, next) {
    try {
        const carteiraSus = req.usuario.carteiraDoSus

        const [usuarios] = await pool.query(
            `SELECT u.Carteira_do_SUS, u.CPF, u.Nome, u.Email,
                    e.Rua, e.Numero, e.Bairro, e.CEP, e.Municipio, e.Complemento
             FROM Usuario u
             JOIN Endereco e ON e.idEndereco = u.idEndereco
             WHERE u.Carteira_do_SUS = ?`,
            [carteiraSus]
        )

        if (usuarios.length === 0) {
            return res.status(404).json({ error: 'Usuário não encontrado' })
        }

        const usuario = usuarios[0]

        res.json({
            carteiraDoSus: usuario.Carteira_do_SUS,
            cpf: usuario.CPF,
            nome: usuario.Nome,
            email: usuario.Email,
            endereco: {
                rua: usuario.Rua,
                numero: usuario.Numero,
                bairro: usuario.Bairro,
                cep: usuario.CEP,
                municipio: usuario.Municipio,
                complemento: usuario.Complemento,
            },
        })
    } catch (error) {
        next(error)
    }
}

async function atualizarPerfil(req, res, next) {
    try {
        const carteiraSus = req.usuario.carteiraDoSus
        const { nome, email, cep, rua, numero, bairro, municipio, senhaAtual, novaSenha, confirmacaoNovaSenha } = req.body

        const [usuarios] = await pool.query(
            `SELECT u.idEndereco, u.Senha, e.CEP, e.Rua, e.Numero, e.Bairro, e.Municipio
             FROM Usuario u JOIN Endereco e ON e.idEndereco = u.idEndereco
             WHERE u.Carteira_do_SUS = ?`,
            [carteiraSus]
        )

        if (usuarios.length === 0) {
            return res.status(404).json({ error: 'Usuário não encontrado' })
        }

        const { idEndereco, Senha: senhaHashAtual } = usuarios[0]

        if (nome !== undefined) {
            const nomeLimpo = nome.trim()
            if (!nomeLimpo) {
                return res.status(400).json({ error: 'O nome não pode ficar em branco' })
            }
            await pool.query(
                'UPDATE Usuario SET Nome = ? WHERE Carteira_do_SUS = ?',
                [nomeLimpo, carteiraSus]
            )
        }

        if (email !== undefined) {
            const emailLimpo = String(email).trim().toLowerCase()

            if (!EMAIL_REGEX.test(emailLimpo)) {
                return res.status(400).json({ error: 'Informe um e-mail válido' })
            }

            try {
                await pool.query(
                    'UPDATE Usuario SET Email = ? WHERE Carteira_do_SUS = ?',
                    [emailLimpo, carteiraSus]
                )
            } catch (e) {
                if (e.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({ error: 'Este e-mail já está em uso' })
                }
                throw e
            }
        }

        if (cep && rua && bairro && municipio && numero) {
            const anterior = usuarios[0]
            const normalizar = (texto) => String(texto || '').trim().toLocaleLowerCase('pt-BR')
            const enderecoMudou = anterior.CEP.replace(/\D/g, '') !== cep.replace(/\D/g, '') ||
                normalizar(anterior.Rua) !== normalizar(rua) ||
                normalizar(anterior.Numero) !== normalizar(numero) ||
                normalizar(anterior.Bairro) !== normalizar(bairro) ||
                normalizar(anterior.Municipio) !== normalizar(municipio)
            await pool.query(
                `UPDATE Endereco SET CEP = ?, Rua = ?, Numero = ?, Bairro = ?, Municipio = ?
                 ${enderecoMudou ? ', Latitude = NULL, Longitude = NULL' : ''} WHERE idEndereco = ?`,
                [cep.replace(/\D/g, ''), rua, numero.trim(), bairro, municipio, idEndereco]
            )
        }

        if (novaSenha) {
            if (!senhaAtual) {
                return res.status(400).json({ error: 'Informe a senha atual' })
            }

            const senhaAtualValida = await bcrypt.compare(senhaAtual, senhaHashAtual)
            if (!senhaAtualValida) {
                return res.status(401).json({ error: 'Senha atual incorreta' })
            }

            if (novaSenha !== confirmacaoNovaSenha) {
                return res.status(400).json({ error: 'As senhas não coincidem' })
            }

            const senhaHash = await bcrypt.hash(novaSenha, 10)
            await pool.query(
                'UPDATE Usuario SET Senha = ? WHERE Carteira_do_SUS = ?',
                [senhaHash, carteiraSus]
            )
        }

        res.json({ message: 'Perfil atualizado com sucesso' })
    } catch (error) {
        next(error)
    }
}

module.exports = { buscarPerfil, atualizarPerfil }
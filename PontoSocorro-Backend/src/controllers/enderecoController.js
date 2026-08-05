const { buscarEnderecoPorCep } = require('../services/viaCepService')

async function consultarCep(req, res) {
    const { cep } = req.params

    try {
        const endereco = await buscarEnderecoPorCep(cep)
        res.json(endereco)
    } catch (error) {
        res.status(400).json({ error: error.message })
    }
}

module.exports = { consultarCep }
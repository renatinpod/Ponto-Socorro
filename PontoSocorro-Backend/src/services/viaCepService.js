const axios = require('axios')

async function buscarEnderecoPorCep(cep) {
    const cepLimpo = cep.replace(/\D/g, '')

    if (cepLimpo.length !== 8) {
        throw new Error('CEP inválido')
    }

    const { data } = await axios.get(`https://viacep.com.br/ws/${cepLimpo}/json/`)

    if (data.erro) {
        throw new Error('CEP não encontrado')
    }

    return {
        rua: data.logradouro,
        bairro: data.bairro,
        municipio: data.localidade,
        uf: data.uf,
    }
}

module.exports = { buscarEnderecoPorCep }
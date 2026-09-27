const axios = require('axios')
const pool = require('../config/db')

// O endereço só é enviado ao provedor configurado no servidor, nunca pelo aplicativo.
const digitos = (valor) => String(valor || '').replace(/\D/g, '')
const normalizar = (valor) => String(valor || '').trim().toLocaleLowerCase('pt-BR')

async function consultarGeoapify(endereco) {
    const resposta = await axios.get('https://api.geoapify.com/v1/geocode/search', {
        timeout: 8000,
        params: {
            housenumber: String(endereco.Numero).trim(),
            street: endereco.Rua,
            postcode: digitos(endereco.CEP),
            city: endereco.Municipio,
            state: 'Minas Gerais',
            country: 'Brazil',
            filter: 'countrycode:br',
            format: 'json',
            limit: 5,
            apiKey: process.env.GEOAPIFY_KEY.trim(),
        },
    })
    const candidatos = Array.isArray(resposta.data?.results) ? resposta.data.results : []
    return candidatos.find((item) =>
        item.result_type === 'building' &&
        normalizar(item.housenumber) === normalizar(endereco.Numero) &&
        normalizar(item.country_code) === 'br' &&
        (!item.postcode || digitos(item.postcode) === digitos(endereco.CEP)) &&
        (!item.city || normalizar(item.city) === normalizar(endereco.Municipio)) &&
        (!item.rank?.match_type || item.rank.match_type === 'full_match') &&
        item.lat != null && item.lon != null &&
        Number.isFinite(Number(item.lat)) && Number.isFinite(Number(item.lon)) &&
        Math.abs(Number(item.lat)) <= 90 && Math.abs(Number(item.lon)) <= 180)
}

async function consultarNominatim(endereco, base) {
    let destino
    try {
        destino = new URL('search', `${base.replace(/\/$/, '')}/`)
    } catch {
        const erro = new Error('URL da geocodificação inválida')
        erro.configuracaoInvalida = true
        throw erro
    }
    if (destino.hostname === 'nominatim.openstreetmap.org') {
        const erro = new Error('Configure uma instância privada para endereços residenciais')
        erro.configuracaoInvalida = true
        throw erro
    }
    const resposta = await axios.get(destino.toString(), {
        timeout: 8000,
        params: {
            street: `${String(endereco.Numero).trim()} ${endereco.Rua}`,
            city: endereco.Municipio,
            state: 'Minas Gerais',
            postalcode: endereco.CEP,
            countrycodes: 'br',
            format: 'jsonv2',
            addressdetails: 1,
            limit: 3,
        },
    })
    const candidatos = Array.isArray(resposta.data) ? resposta.data : []
    return candidatos.find((item) =>
        normalizar(item.address?.house_number) === normalizar(endereco.Numero) &&
        (!item.address?.postcode || digitos(item.address.postcode) === digitos(endereco.CEP)) &&
        item.lat != null && item.lon != null &&
        Number.isFinite(Number(item.lat)) && Number.isFinite(Number(item.lon)) &&
        Math.abs(Number(item.lat)) <= 90 && Math.abs(Number(item.lon)) <= 180)
}

async function geocodificarResidencia(req, res, next) {
    try {
        const [usuarios] = await pool.query(
            `SELECT e.Rua, e.Numero, e.Bairro, e.CEP, e.Municipio, e.Latitude, e.Longitude
             FROM Usuario u JOIN Endereco e ON e.idEndereco = u.idEndereco
             WHERE u.Carteira_do_SUS = ?`,
            [req.usuario.carteiraDoSus]
        )
        if (!usuarios.length) return res.status(404).json({ error: 'Residência não encontrada' })
        const endereco = usuarios[0]
        if (endereco.Latitude !== null && endereco.Longitude !== null &&
            Number.isFinite(Number(endereco.Latitude)) && Number.isFinite(Number(endereco.Longitude))) {
            return res.json({ latitude: Number(endereco.Latitude), longitude: Number(endereco.Longitude) })
        }
        const chave = process.env.GEOAPIFY_KEY?.trim()
        const base = process.env.NOMINATIM_URL
        if (!chave && !base) {
            return res.status(503).json({ error: 'A localização automática do endereço ainda não foi configurada no servidor.' })
        }

        let encontrado
        try {
            encontrado = chave
                ? await consultarGeoapify(endereco)
                : await consultarNominatim(endereco, base)
        } catch (erro) {
            if (erro.configuracaoInvalida) return res.status(503).json({ error: erro.message })
            return res.status(502).json({ error: 'Não foi possível consultar o serviço de localização. Tente novamente.' })
        }
        // Um ponto da rua ou do CEP não confirma a posição do número da casa.
        if (!encontrado) {
            return res.status(404).json({ error: 'O serviço não encontrou o número da residência com precisão. Confira rua, número e CEP no perfil.' })
        }
        // Armazena só após confirmar o número; evita repetir a consulta nas próximas visitas.
        // Confere novamente o endereço para não salvar resultado antigo após uma edição concorrente.
        const latitude = Number(encontrado.lat)
        const longitude = Number(encontrado.lon)
        const [atualizacao] = await pool.query(
            `UPDATE Endereco e JOIN Usuario u ON u.idEndereco = e.idEndereco
             SET e.Latitude = ?, e.Longitude = ?
             WHERE u.Carteira_do_SUS = ? AND e.CEP = ? AND e.Rua = ? AND e.Numero = ?
               AND e.Bairro = ? AND e.Municipio = ?`,
            [latitude, longitude, req.usuario.carteiraDoSus, endereco.CEP,
                endereco.Rua, endereco.Numero, endereco.Bairro, endereco.Municipio]
        )
        if (!atualizacao.affectedRows) {
            return res.status(409).json({ error: 'O endereço foi alterado durante a busca. Tente novamente.' })
        }
        return res.json({
            latitude,
            longitude,
        })
    } catch (error) {
        next(error)
    }
}

module.exports = { geocodificarResidencia }

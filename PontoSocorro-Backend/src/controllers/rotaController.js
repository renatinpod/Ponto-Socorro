const axios = require('axios')
const pool = require('../config/db')

async function obterRota(req, res, next) {
    try {
        const latitude = Number(req.query.origemLatitude)
        const longitude = Number(req.query.origemLongitude)
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude) ||
            Math.abs(latitude) > 90 || Math.abs(longitude) > 180 ||
            req.query.origemLatitude === undefined || req.query.origemLongitude === undefined) {
            return res.status(400).json({ error: 'Coordenadas de origem inválidas' })
        }

        const [unidades] = await pool.query(
            'SELECT Latitude, Longitude FROM Estabelecimento_de_saude WHERE CNES = ?',
            [req.params.cnes]
        )
        if (!unidades.length) return res.status(404).json({ error: 'Unidade não encontrada' })
        const destino = unidades[0]
        if (destino.Latitude == null || destino.Longitude == null) {
            return res.status(422).json({ error: 'Unidade sem coordenadas cadastradas' })
        }

        const base = process.env.OSRM_URL
        if (!base) return res.status(503).json({ error: 'Servidor de rotas não configurado' })
        let endpoint
        try {
            const url = new URL(base)
            if (!['http:', 'https:'].includes(url.protocol) || url.hostname === 'router.project-osrm.org') {
                throw new Error('Endereço de serviço não permitido')
            }
            endpoint = `${url.toString().replace(/\/$/, '')}/route/v1/driving/${longitude},${latitude};${destino.Longitude},${destino.Latitude}`
        } catch {
            return res.status(503).json({ error: 'Configure uma instância de rotas própria ou contratada' })
        }

        let resposta
        try {
            resposta = await axios.get(endpoint, {
                timeout: 8000,
                params: { overview: 'full', geometries: 'geojson', steps: 'false' },
            })
        } catch {
            return res.status(502).json({ error: 'Falha ao consultar o servidor de rotas' })
        }
        const rota = resposta.data?.routes?.[0]
        const pontos = rota?.geometry?.coordinates
        if (resposta.data?.code !== 'Ok' || !Array.isArray(pontos) || pontos.length < 2) {
            return res.status(404).json({ error: 'Trajeto pelas ruas não encontrado' })
        }
        if (!Number.isFinite(rota.distance) || !Number.isFinite(rota.duration) ||
            rota.distance < 0 || rota.duration < 0 ||
            pontos.some((p) => !Array.isArray(p) || p.length < 2)) {
            return res.status(502).json({ error: 'Resposta de rota inválida' })
        }
        const coordenadas = pontos.map(([lon, lat]) => ({ latitude: lat, longitude: lon }))
        if (coordenadas.some((p) => !Number.isFinite(p.latitude) || !Number.isFinite(p.longitude))) {
            return res.status(502).json({ error: 'Resposta de rota inválida' })
        }
        return res.json({
            coordenadas,
            distanciaKm: Math.round(rota.distance / 100) / 10,
            duracaoMin: Math.ceil(rota.duration / 60),
        })
    } catch (error) {
        next(error)
    }
}

module.exports = { obterRota }

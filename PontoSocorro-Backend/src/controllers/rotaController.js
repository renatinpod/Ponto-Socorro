const axios = require('axios')
const pool = require('../config/db')

async function obterRota(req, res, next) {
    try {
        const { cnes } = req.params

        const origemLatitude = req.query.origemLatitude
        const origemLongitude = req.query.origemLongitude

        const latitude = Number(origemLatitude)
        const longitude = Number(origemLongitude)

        if (
            origemLatitude == null ||
            origemLongitude == null ||
            String(origemLatitude).trim() === '' ||
            String(origemLongitude).trim() === '' ||
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            Math.abs(latitude) > 90 ||
            Math.abs(longitude) > 180
        ) {
            return res.status(400).json({
                error: 'Coordenadas de origem invalidas'
            })
        }

        const [unidades] = await pool.query(
            `SELECT Latitude, Longitude
             FROM Estabelecimento_de_saude
             WHERE CNES = ?`,
            [cnes]
        )

        if (!unidades.length) {
            return res.status(404).json({
                error: 'Unidade de saude nao encontrada'
            })
        }

        const destino = unidades[0]

        const destinoLatitude = Number(destino.Latitude)
        const destinoLongitude = Number(destino.Longitude)

        if (
            destino.Latitude == null ||
            destino.Longitude == null ||
            !Number.isFinite(destinoLatitude) ||
            !Number.isFinite(destinoLongitude) ||
            Math.abs(destinoLatitude) > 90 ||
            Math.abs(destinoLongitude) > 180
        ) {
            return res.status(422).json({
                error: 'Unidade sem coordenadas validas'
            })
        }

        const chave = process.env.GEOAPIFY_KEY?.trim()

        if (!chave) {
            return res.status(503).json({
                error: 'Servico de rotas nao configurado'
            })
        }

        let dados

        try {
            const resposta = await axios.get(
                'https://api.geoapify.com/v1/routing',
                {
                    params: {
                        waypoints:
                            `${latitude},${longitude}|` +
                            `${destinoLatitude},${destinoLongitude}`,
                        mode: 'drive',
                        units: 'metric',
                        format: 'geojson',
                        apiKey: chave
                    },
                    timeout: 8000
                }
            )

            dados = resposta.data

        } catch (erro) {
            return res.status(502).json({
                error: 'Servico de rotas temporariamente indisponivel'
            })
        }

        const rota = dados.features?.[0]

        if (!rota) {
            return res.status(404).json({
                error: 'Nenhuma rota encontrada'
            })
        }

        const geometria = rota.geometry

        let pontos

        if (geometria?.type === 'MultiLineString') {
            pontos = geometria.coordinates.flat()
        } else if (geometria?.type === 'LineString') {
            pontos = geometria.coordinates
        } else {
            return res.status(502).json({
                error: 'Geometria da rota invalida'
            })
        }

        const distancia = rota.properties?.distance
        const duracao = rota.properties?.time

        if (
            !Number.isFinite(distancia) ||
            !Number.isFinite(duracao) ||
            distancia < 0 ||
            duracao < 0 ||
            !Array.isArray(pontos) ||
            pontos.length < 2 ||
            !pontos.every(p =>
                Array.isArray(p) &&
                Number.isFinite(p[0]) &&
                Number.isFinite(p[1]) &&
                Math.abs(p[0]) <= 180 &&
                Math.abs(p[1]) <= 90
            )
        ) {
            return res.status(502).json({
                error: 'Dados da rota invalidos'
            })
        }

        const coordenadas = pontos.map(p => ({
            latitude: p[1],
            longitude: p[0]
        }))

        return res.json({
            coordenadas,
            distanciaKm: Math.round(distancia / 100) / 10,
            duracaoMin: Math.ceil(duracao / 60)
        })

    } catch (erro) {
        next(erro)
    }
}

module.exports = { obterRota }

import { Coordenadas } from '@/utils/localizacao'

type Regiao = Coordenadas & { latitudeDelta: number; longitudeDelta: number }

type Props = {
    destino: Coordenadas
    origem: Coordenadas | null
    rota: Coordenadas[] | null
    regiao: Regiao
    nome: string
}

// A prévia só envia ao OpenStreetMap a posição pública da unidade.
// A origem residencial só é enviada ao Google Maps quando a pessoa toca no mapa.
export function UnidadeMapa({ destino, nome }: Props) {
    const margem = 0.008
    const bbox = [
        destino.longitude - margem, destino.latitude - margem,
        destino.longitude + margem, destino.latitude + margem,
    ].join(',')
    const url = 'https://www.openstreetmap.org/export/embed.html?' +
        `bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${destino.latitude}%2C${destino.longitude}`

    return (
        <iframe title={`Mapa de ${nome}`} src={url} loading="lazy" referrerPolicy="no-referrer"
            style={{ width: '100%', height: 230, border: 0, borderRadius: 12, pointerEvents: 'none' }} />
    )
}

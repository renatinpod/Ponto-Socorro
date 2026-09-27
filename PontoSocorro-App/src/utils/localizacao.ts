export type Endereco = {
    rua: string
    numero: string
    bairro: string
    cep: string
    municipio: string
    complemento?: string | null
}

export type Coordenadas = { latitude: number; longitude: number }

export type Estabelecimento = {
    cnes: string
    tipo: string
    nome: string
    horarioDeAtendimento: string | null
    telefone: string | null
    coordenadas: Coordenadas | null
    endereco: Endereco
}

export function enderecoCompleto(endereco: Endereco): string {
    const numero = endereco.numero && !/^s\/?n$/i.test(endereco.numero.trim())
        ? `, ${endereco.numero.trim()}` : ''
    return `${endereco.rua}${numero}, ${endereco.bairro}, ${endereco.municipio}, MG, Brasil`
}

export function distanciaEmKm(origem: Coordenadas, destino: Coordenadas): number {
    const rad = Math.PI / 180
    const dLat = (destino.latitude - origem.latitude) * rad
    const dLon = (destino.longitude - origem.longitude) * rad
    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(origem.latitude * rad) * Math.cos(destino.latitude * rad) *
        Math.sin(dLon / 2) ** 2
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

// Maps URLs abrem a rota no aplicativo de mapas sem precisar de chave de API.
export function urlDaRota(destino: string, origem?: string): string {
    const base = 'https://www.google.com/maps/dir/?api=1'
    const parametros = origem ? `&origin=${encodeURIComponent(origem)}` : ''
    return `${base}${parametros}&destination=${encodeURIComponent(destino)}&travelmode=driving`
}

export function corrigirTexto(texto: string | null | undefined): string {
    if (!texto) return ''
    if (!texto.includes('Ã') && !texto.includes('Â')) return texto
    try {
        return decodeURIComponent(escape(texto))
    } catch {
        return texto
    }
}
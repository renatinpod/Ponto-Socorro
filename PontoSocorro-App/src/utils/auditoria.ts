
import api from '@/utils/api'

type RespostaRegistrada = {
    perguntaId: string
    resposta: 'sim' | 'nao'
}

type RegistroAvaliacao = {
    idAvaliacao: number
    tokenRecomendacao: string
}

type UnidadeRecomendada = {
    cnes: string
    criterio:
        | 'localizacao_atual'
        | 'referencia_residencial'
        | 'encaminhamento_hospitalar'
}

const avaliacoesPendentes = new Map<
    string,
    Promise<RegistroAvaliacao | null>
>()

let contador = 0

export function iniciarAuditoria(
    protocoloId: string,
    respostas: RespostaRegistrada[],
    resultadoCor: string
): string {
    const chave = `${Date.now()}-${++contador}`

    const registro = api.post('/api/avaliacoes', {
        protocoloId,
        respostas,
        resultadoCor
    }, {
        timeout: 15000
    }).then(response => {
        const dados = response.data

        if (
            !Number.isSafeInteger(dados.idAvaliacao) ||
            typeof dados.tokenRecomendacao !== 'string'
        ) {
            return null
        }

        return {
            idAvaliacao: dados.idAvaliacao,
            tokenRecomendacao: dados.tokenRecomendacao
        }
    }).catch(() => {
        console.warn('Não foi possível registrar a avaliação.')
        return null
    })

    avaliacoesPendentes.set(chave, registro)

    return chave
}

export async function registrarUnidadesRecomendadas(
    chave: string | undefined,
    unidades: UnidadeRecomendada[]
): Promise<boolean> {
    if (!chave || unidades.length === 0) {
        return false
    }

    const pendente = avaliacoesPendentes.get(chave)

    if (!pendente) {
        return false
    }

    const avaliacao = await pendente

    if (!avaliacao) {
        return false
    }

    try {
        await api.post(
            `/api/avaliacoes/${avaliacao.idAvaliacao}/recomendacoes`,
            {
                tokenRecomendacao:
                    avaliacao.tokenRecomendacao,
                unidades
            },
            {
                timeout: 15000
            }
        )

        avaliacoesPendentes.delete(chave)

        return true

    } catch {
        console.warn(
            'Não foi possível registrar as unidades recomendadas.'
        )

        return false
    }
}

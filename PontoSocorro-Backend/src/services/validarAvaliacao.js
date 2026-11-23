function validarAvaliacao(conteudo, respostas, resultadoInformado) {
    const protocolo = typeof conteudo === 'string'
        ? JSON.parse(conteudo)
        : conteudo

    if (!Array.isArray(protocolo.perguntas) ||
        !Array.isArray(respostas) ||
        respostas.length === 0) {
        throw new Error('Avaliação inválida')
    }

    const perguntas = new Map(
        protocolo.perguntas.map(p => [p.id, p])
    )

    let perguntaId = 'p1'
    let resultadoCalculado = null
    const visitadas = new Set()

    for (const item of respostas) {
        if (resultadoCalculado !== null) {
            throw new Error('Respostas após o fim da avaliação')
        }

        if (visitadas.has(perguntaId)) {
            throw new Error('Ciclo detectado no protocolo')
        }

        visitadas.add(perguntaId)

        const pergunta = perguntas.get(perguntaId)

        if (!pergunta || item.perguntaId !== perguntaId) {
            throw new Error('Sequência de respostas inválida')
        }

        if (!['sim', 'nao'].includes(item.resposta)) {
            throw new Error('Resposta inválida')
        }

        const destino = item.resposta === 'sim'
            ? pergunta.seSim
            : pergunta.seNao

        if (typeof destino === 'string') {
            perguntaId = destino
            continue
        }

        if (destino?.resultado) {
            resultadoCalculado = destino.resultado
            continue
        }

        throw new Error('Fluxo sem classificação final')
    }

    if (!resultadoCalculado) {
        throw new Error('Avaliação incompleta')
    }

    if (resultadoCalculado !== resultadoInformado) {
        throw new Error('Classificação diferente das regras')
    }

    const encaminhamento =
        ['vermelho', 'laranja'].includes(resultadoCalculado)
            ? 'emergencia'
            : 'ubs'

    return {
        resultadoCor: resultadoCalculado,
        encaminhamento
    }
}

module.exports = { validarAvaliacao }

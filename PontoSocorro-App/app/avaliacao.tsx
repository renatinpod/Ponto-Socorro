
import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useState, useRef } from 'react'
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native'

import api from '@/utils/api'
import { AppHeader } from '@/components/AppHeader'
import { NavigationBar } from '@/components/NavigationBar'
import { criterioParaUsuario } from '@/utils/criteriosAcessiveis'
import { iniciarAuditoria } from '@/utils/auditoria'

type Pergunta = {
    id: string
    criterios: string[]
    seSim: { resultado?: string; acao?: string } | string
    seNao: { resultado?: string; acao?: string } | string
}

type ProtocoloConteudo = {
    id: string
    titulo: string
    perguntas: Pergunta[]
}

type RespostaRegistrada = {
    perguntaId: string
    resposta: 'sim' | 'nao'
}

// Normaliza os textos para reconhecer nomes com ou sem acento.
const normalizar = (texto: string) => {
    return texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
}

// Traduções dos títulos técnicos para linguagem simples.
// Os nomes originais permanecem no banco de dados.
const nomesPopulares: Record<string, string> = {
    'cefaleia': 'Dor de cabeça',
    'dor abdominal em adulto': 'Dor na barriga (adulto)',
    'dor abdominal em crianca': 'Dor na barriga (criança)',
    'dispneia': 'Falta de ar',
    'dor toracica': 'Dor no peito',
    'palpitacoes': 'Coração acelerado ou batendo diferente',
    'sincope': 'Desmaio',
    'convulsoes': 'Convulsões',
    'hemorragia': 'Sangramento',
    'diarreia e vomitos': 'Diarreia e vômitos',
}

// Altera somente o título exibido na tela.
const tituloSimplificado = (titulo: string) => {
    const chave = normalizar(titulo)
    return nomesPopulares[chave] ?? titulo
}

export default function Avaliacao() {
    const { protocoloId } =
        useLocalSearchParams<{ protocoloId: string }>()

    const [carregando, setCarregando] = useState(true)

    const [conteudo, setConteudo] =
        useState<ProtocoloConteudo | null>(null)

    const [perguntaAtualId, setPerguntaAtualId] =
        useState<string>('p1')

    const [respostas, setRespostas] =
        useState<RespostaRegistrada[]>([])

    const [enviando, setEnviando] = useState(false)

    const finalizandoRef = useRef(false)

    // Carrega o protocolo original do backend.
    useEffect(() => {
        async function carregarProtocolo() {
            setCarregando(true)

            try {
                const response = await api.get(
                    `/api/protocolos/${protocoloId}`
                )

                const dados = response.data.conteudo

                const conteudoParsed: ProtocoloConteudo =
                    typeof dados === 'string'
                        ? JSON.parse(dados)
                        : dados

                setConteudo(conteudoParsed)
                setPerguntaAtualId('p1')
                setRespostas([])
                setEnviando(false)
                finalizandoRef.current = false

            } catch (error) {
                console.log(
                    'Erro ao carregar protocolo:',
                    error
                )
            } finally {
                setCarregando(false)
            }
        }

        if (protocoloId) {
            carregarProtocolo()
        } else {
            setCarregando(false)
        }
    }, [protocoloId])

    const perguntaAtual = conteudo?.perguntas.find(
        (p) => p.id === perguntaAtualId
    )

    // Registra a avaliação de usuários logados e anônimos.
    // O encaminhamento não depende da conclusão da gravação.
    const finalizarAvaliacao = (
        resultadoCor: string,
        respostasFinais: RespostaRegistrada[]
    ) => {
        if (finalizandoRef.current) return

        finalizandoRef.current = true
        setEnviando(true)

        let chaveAuditoria = ''

        try {
            if (protocoloId) {
                chaveAuditoria = iniciarAuditoria(
                    protocoloId,
                    respostasFinais,
                    resultadoCor
                )
            }
        } catch {
            console.warn(
                'Não foi possível iniciar a auditoria.'
            )
        }

        // Envia somente a chave temporária para a próxima tela.
        // O token de segurança permanece na memória do aplicativo.
        router.replace({
            pathname:
                resultadoCor === 'vermelho' ||
                resultadoCor === 'laranja'
                    ? '/emergencia'
                    : '/recomendacoes',
            params: {
                resultadoCor,
                sintoma: conteudo?.titulo || '',
                chaveAuditoria,
            },
        })
    }

    // Mantém a lógica original das respostas.
    const responder = (resposta: 'sim' | 'nao') => {
        if (
            !perguntaAtual ||
            enviando ||
            finalizandoRef.current
        ) return

        const novaResposta: RespostaRegistrada = {
            perguntaId: perguntaAtual.id,
            resposta,
        }

        const respostasAtualizadas = [
            ...respostas,
            novaResposta,
        ]

        setRespostas(respostasAtualizadas)

        const proximo =
            resposta === 'sim'
                ? perguntaAtual.seSim
                : perguntaAtual.seNao

        if (typeof proximo === 'string') {
            setPerguntaAtualId(proximo)
            return
        }

        if (proximo.resultado) {
            finalizarAvaliacao(
                proximo.resultado,
                respostasAtualizadas
            )
            return
        }

        if (proximo.acao === 'usar_outro_fluxograma') {
            router.replace('/')
        }
    }

    const handleVoltar = () => {
        if (router.canGoBack()) {
            router.back()
        } else {
            router.replace('/')
        }
    }

    if (carregando) {
        return (
            <View style={styles.background}>
                <AppHeader />

                <View style={styles.center}>
                    <ActivityIndicator
                        size="large"
                        color="#4FA6D8"
                    />
                </View>

                <NavigationBar />
            </View>
        )
    }

    if (!conteudo || !perguntaAtual) {
        return (
            <View style={styles.background}>
                <AppHeader />

                <View style={styles.center}>
                    <Text>
                        Não foi possível carregar a avaliação.
                    </Text>
                </View>

                <NavigationBar />
            </View>
        )
    }

    return (
        <View style={styles.background}>
            <AppHeader />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
            >
                <TouchableOpacity
                    onPress={handleVoltar}
                    style={styles.backButton}
                >
                    <Text style={styles.backButtonText}>
                        ← Avaliação de sintomas
                    </Text>
                </TouchableOpacity>

                {/* Título traduzido para linguagem simples */}
                <Text style={styles.subtitle}>
                    {tituloSimplificado(conteudo.titulo)}
                </Text>

                <Text style={styles.perguntaTexto}>
                    Você apresenta algum dos seguintes sintomas?
                </Text>

                {/* Critérios simplificados sem alterar a lógica */}
                <View style={styles.criteriosBox}>
                    {perguntaAtual.criterios.map(
                        (criterio, index) => (
                            <Text
                                key={index}
                                style={styles.criterioText}
                            >
                                {'• '}
                                {criterioParaUsuario(criterio)}
                            </Text>
                        )
                    )}
                </View>

                <View style={styles.botoes}>
                    <TouchableOpacity
                        style={styles.button}
                        onPress={() => responder('sim')}
                        disabled={enviando}
                    >
                        <Text style={styles.buttonText}>
                            SIM
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.button,
                            styles.buttonNao,
                        ]}
                        onPress={() => responder('nao')}
                        disabled={enviando}
                    >
                        <Text style={styles.buttonText}>
                            NÃO
                        </Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.aviso}>
                    O Ponto Socorro não substitui uma avaliação médica.
                </Text>
            </ScrollView>

            <NavigationBar />
        </View>
    )
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },

    scrollContent: {
        flexGrow: 1,
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
        paddingHorizontal: 24,
        paddingTop: 18,
        paddingBottom: 28,
    },

    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },

    backButton: {
        marginBottom: 24,
    },

    backButtonText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1B1B1B',
    },

    subtitle: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 20,
        color: '#1B1B1B',
    },

    perguntaTexto: {
        fontSize: 17,
        fontWeight: '600',
        marginBottom: 16,
        color: '#1B1B1B',
    },

    criteriosBox: {
        marginBottom: 20,
    },

    criterioText: {
        fontSize: 16,
        color: '#333333',
        marginBottom: 8,
        lineHeight: 22,
    },

    botoes: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 12,
    },

    button: {
        backgroundColor: '#E8262A',
        borderRadius: 20,
        paddingVertical: 14,
        alignItems: 'center',
        flex: 1,
        maxWidth: 150,
    },

    buttonNao: {
        backgroundColor: '#219653',
    },

    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },

    aviso: {
        fontSize: 13,
        color: '#4D4D4D',
        marginTop: 20,
        textAlign: 'center',
    },
})

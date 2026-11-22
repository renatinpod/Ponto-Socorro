
import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native'
import api from '@/utils/api'
import { criterioParaUsuario } from '@/utils/criteriosAcessiveis'
import { AppHeader } from '@/components/AppHeader'
import { NavigationBar } from '@/components/NavigationBar'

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

export default function Avaliacao() {
    const { protocoloId } = useLocalSearchParams<{
        protocoloId: string
    }>()

    const [carregando, setCarregando] = useState(true)
    const [conteudo, setConteudo] =
        useState<ProtocoloConteudo | null>(null)
    const [perguntaAtualId, setPerguntaAtualId] =
        useState<string>('p1')
    const [respostas, setRespostas] =
        useState<RespostaRegistrada[]>([])
    const [enviando, setEnviando] = useState(false)

    useEffect(() => {
        async function carregarProtocolo() {
            try {
                const response = await api.get(
                    `/api/protocolos/${protocoloId}`
                )

                const conteudoParsed: ProtocoloConteudo =
                    JSON.parse(response.data.conteudo)

                setConteudo(conteudoParsed)
            } catch (error) {
                console.log(
                    'Erro ao carregar protocolo:',
                    error
                )
            } finally {
                setCarregando(false)
            }
        }

        carregarProtocolo()
    }, [protocoloId])

    const perguntaAtual = conteudo?.perguntas.find(
        (p) => p.id === perguntaAtualId
    )

    const finalizarAvaliacao = async (
        resultadoCor: string,
        respostasFinais: RespostaRegistrada[]
    ) => {
        setEnviando(true)

        try {
            await api.post('/api/avaliacoes', {
                protocoloId,
                respostas: respostasFinais,
                resultadoCor
            })
        } catch (error) {
            console.log(
                'Erro ao salvar avaliação:',
                error
            )
        } finally {
            setEnviando(false)
        }

        router.replace({
            pathname:
                resultadoCor === 'vermelho' ||
                resultadoCor === 'laranja'
                    ? '/emergencia'
                    : '/recomendacoes',
            params: {
                resultadoCor,
                sintoma: conteudo?.titulo || ''
            }
        })
    }

    const responder = (resposta: 'sim' | 'nao') => {
        if (!perguntaAtual || enviando) return

        const novaResposta: RespostaRegistrada = {
            perguntaId: perguntaAtual.id,
            resposta
        }

        const respostasAtualizadas = [
            ...respostas,
            novaResposta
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
            <View style={styles.center}>
                <ActivityIndicator
                    size="large"
                    color="#4FA6D8"
                />
            </View>
        )
    }

    if (!conteudo || !perguntaAtual) {
        return (
            <View style={styles.center}>
                <Text>
                    Não foi possível carregar a avaliação.
                </Text>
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

                <Text style={styles.subtitle}>
                    {conteudo.titulo}
                </Text>

                <Text style={styles.perguntaTexto}>
                    Você apresenta algum dos seguintes sintomas?
                </Text>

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

                <View style={styles.botoesContainer}>
                    <TouchableOpacity
                        style={[
                            styles.button,
                            styles.buttonSim
                        ]}
                        onPress={() => responder('sim')}
                        disabled={enviando}
                        accessibilityRole="button"
                    >
                        <Text style={styles.buttonText}>
                            SIM
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.button,
                            styles.buttonNao
                        ]}
                        onPress={() => responder('nao')}
                        disabled={enviando}
                        accessibilityRole="button"
                    >
                        <Text style={styles.buttonText}>
                            NÃO
                        </Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.aviso}>
                    O Ponto Socorro não substitui uma
                    avaliação médica.
                </Text>
            </ScrollView>

            <NavigationBar />
        </View>
    )
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
        backgroundColor: '#FFFFFF'
    },

    scrollContent: {
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
        paddingHorizontal: 24,
        paddingTop: 18,
        paddingBottom: 40
    },

    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    backButton: {
        marginBottom: 24
    },

    backButtonText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1B1B1B'
    },

    subtitle: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 20,
        color: '#1B1B1B'
    },

    perguntaTexto: {
        fontSize: 17,
        fontWeight: '600',
        marginBottom: 16,
        color: '#1B1B1B'
    },

    criteriosBox: {
        marginBottom: 20
    },

    criterioText: {
        fontSize: 16,
        color: '#333333',
        marginBottom: 8,
        lineHeight: 22
    },

    botoesContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 12,
        width: '100%',
        marginTop: 10
    },

    button: {
        flex: 1,
        borderRadius: 20,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center'
    },

    buttonSim: {
        backgroundColor: '#ED2429'
    },

    buttonNao: {
        backgroundColor: '#229653'
    },

    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700'
    },

    aviso: {
        fontSize: 13,
        color: '#666666',
        textAlign: 'center',
        marginTop: 20,
        marginBottom: 20
    },

    logoWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20
    },

    logoIcon: {
        width: 280,
        height: 260
    }
})

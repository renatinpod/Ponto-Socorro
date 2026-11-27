
import { Ionicons } from '@expo/vector-icons'
import { Link, router, useLocalSearchParams } from 'expo-router'
import * as Location from 'expo-location'
import { useEffect, useState } from 'react'
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import api from '@/utils/api'
import { AppHeader } from '@/components/AppHeader'
import { NavigationBar } from '@/components/NavigationBar'
import { Coordenadas, Estabelecimento, distanciaEmKm } from '@/utils/localizacao'
import { registrarUnidadesRecomendadas } from '@/utils/auditoria'

type Opcao = {
    unidade: Estabelecimento
    distancia: number
}

function maisProxima(
    unidades: Estabelecimento[],
    origem: Coordenadas | null
): Opcao | null {
    if (!origem) return null

    const disponiveis = unidades.filter(
        (unidade) =>
            unidade.coordenadas &&
            Number.isFinite(unidade.coordenadas.latitude) &&
            Number.isFinite(unidade.coordenadas.longitude)
    )

    if (!disponiveis.length) return null

    return disponiveis.map((unidade) => ({
        unidade,
        distancia: distanciaEmKm(
            origem,
            unidade.coordenadas!
        ),
    })).sort((a, b) => a.distancia - b.distancia)[0]
}

export default function Recomendacoes() {
    const {
        resultadoCor,
        sintoma,
        chaveAuditoria
    } = useLocalSearchParams<{
        resultadoCor?: string
        sintoma?: string
        chaveAuditoria?: string
    }>()

    const [unidades, setUnidades] =
        useState<Estabelecimento[]>([])

    const [atual, setAtual] =
        useState<Coordenadas | null>(null)

    const [casa, setCasa] =
        useState<Coordenadas | null>(null)

    const [usuarioLogado, setUsuarioLogado] =
        useState(false)

    const [temResidencia, setTemResidencia] =
        useState(false)

    const [erroResidencia, setErroResidencia] =
        useState('')

    const [corrigirEndereco, setCorrigirEndereco] =
        useState(false)

    const [carregando, setCarregando] =
        useState(true)

    const [aviso, setAviso] = useState('')

    useEffect(() => {
        let ativo = true

        async function carregar() {
            let temEndereco = false

            try {
                const resposta =
                    await api.get<Estabelecimento[]>(
                        '/api/estabelecimentos?tipo=ubs'
                    )

                if (ativo) setUnidades(resposta.data)

            } catch {
                if (ativo) {
                    setAviso(
                        'Não foi possível carregar as UBSs. Confira a conexão com o servidor.'
                    )
                }
            }

            // Identifica se o usuário possui uma sessão válida.
            try {
                const token = await AsyncStorage.getItem(
                    '@pontosocorro:token'
                )

                if (!token) {
                    throw new Error('Usuario anonimo')
                }

                const resposta = await api.get<{
                    endereco: object | null
                }>('/api/usuario/perfil')

                temEndereco = Boolean(
                    resposta.data.endereco
                )

                if (ativo) {
                    setUsuarioLogado(true)
                    setTemResidencia(temEndereco)
                }

            } catch {
                if (ativo) {
                    setUsuarioLogado(false)
                    setTemResidencia(false)
                }

                // Usuários anônimos continuam utilizando
                // a localização atual normalmente.
            }

            try {
                const permissao = (
                    await Location.requestForegroundPermissionsAsync()
                ).granted

                if (permissao) {
                    const posicao =
                        await Location.getCurrentPositionAsync({
                            accuracy: Location.Accuracy.Balanced
                        })

                    if (ativo) setAtual(posicao.coords)

                } else if (ativo) {
                    setAviso(
                        'Ative a permissão de localização para encontrar a UBS próxima de você.'
                    )
                }

            } catch {
                if (ativo) {
                    setAviso(
                        'Não foi possível obter o GPS. Confira a localização do celular.'
                    )
                }
            }

            if (temEndereco) {
                try {
                    const resposta =
                        await api.get<Coordenadas>(
                            '/api/usuario/perfil/coordenadas'
                        )

                    if (ativo) setCasa(resposta.data)

                } catch (error: any) {
                    if (ativo) {
                        setErroResidencia(
                            error.response?.status === 503
                                ? 'A recomendação pela residência está temporariamente indisponível.'
                                : error.response?.data?.error ||
                                  'Não foi possível localizar sua residência. Tente novamente.'
                        )

                        setCorrigirEndereco(
                            error.response?.status === 404
                        )
                    }
                }
            }

            if (ativo) setCarregando(false)
        }

        carregar()

        return () => {
            ativo = false
        }
    }, [])

    const pertoDeCasa = maisProxima(unidades, casa)
    const pertoDeMim = maisProxima(unidades, atual)

    const cnesAtual = pertoDeMim?.unidade.cnes

    const cnesResidencia = usuarioLogado
        ? pertoDeCasa?.unidade.cnes
        : undefined

    // Registra somente as unidades efetivamente recomendadas.
    // Não envia as coordenadas pessoais para a auditoria.
    useEffect(() => {
        if (carregando || !chaveAuditoria) return

        const recomendacoes: {
            cnes: string
            criterio:
                | 'localizacao_atual'
                | 'referencia_residencial'
        }[] = []

        if (cnesAtual) {
            recomendacoes.push({
                cnes: String(cnesAtual),
                criterio: 'localizacao_atual'
            })
        }

        if (usuarioLogado && cnesResidencia) {
            recomendacoes.push({
                cnes: String(cnesResidencia),
                criterio: 'referencia_residencial'
            })
        }

        if (recomendacoes.length > 0) {
            void registrarUnidadesRecomendadas(
                chaveAuditoria,
                recomendacoes
            )
        }

    }, [
        carregando,
        chaveAuditoria,
        usuarioLogado,
        cnesAtual,
        cnesResidencia
    ])

    function cartao(
        titulo: string,
        opcao: Opcao | null,
        origem: 'casa' | 'atual'
    ) {
        return (
            <View style={styles.grupo}>
                <Text style={styles.rotulo}>
                    {titulo}
                </Text>

                {opcao ? (
                    <TouchableOpacity
                        style={styles.card}
                        onPress={() => router.push({
                            pathname: '/ubs',
                            params: {
                                cnes: opcao.unidade.cnes,
                                origem,
                                resultadoCor
                            },
                        })}
                        accessibilityRole="button"
                        accessibilityLabel={
                            'Ver ' + opcao.unidade.nome
                        }
                    >
                        <Ionicons
                            name="medkit-outline"
                            size={56}
                            color="#111111"
                        />

                        <View style={styles.cardTexto}>
                            <Text style={styles.nome}>
                                {opcao.unidade.nome}
                            </Text>

                            <Text style={styles.subtexto}>
                                Unidade Básica de Saúde
                            </Text>

                            <Text style={styles.subtexto}>
                                {opcao.unidade.horarioDeAtendimento ||
                                    'Confira o horário na unidade'}
                            </Text>

                            <Text style={styles.distancia}>
                                {opcao.distancia.toFixed(1)} km em linha reta
                            </Text>
                        </View>
                    </TouchableOpacity>
                ) : (
                    <Text style={styles.mensagem}>
                        {origem === 'casa'
                            ? temResidencia
                                ? (
                                    erroResidencia ||
                                    'Não há UBS com coordenadas cadastradas.'
                                )
                                : 'Cadastre seu endereço para localizar a UBS próxima à sua residência.'
                            : 'Não foi possível localizar o celular. Ative o GPS e a permissão de localização.'}
                    </Text>
                )}

                {origem === 'casa' &&
                    temResidencia &&
                    !opcao &&
                    corrigirEndereco ? (
                    <TouchableOpacity
                        onPress={() => router.push('/perfil')}
                        accessibilityRole="button"
                    >
                        <Text style={styles.link}>
                            Abrir Meu Perfil
                        </Text>
                    </TouchableOpacity>
                ) : null}
            </View>
        )
    }

    return (
        <View style={styles.tela}>
            <AppHeader voltar />

            <ScrollView
                contentContainerStyle={styles.conteudo}
            >
                <Text style={styles.titulo}>
                    Unidade de Saúde Recomendada
                </Text>

                <Text style={styles.sintoma}>
                    {sintoma || 'Orientação de atendimento'}
                </Text>

                <Text style={styles.aviso}>
                    Nosso sistema não substitui uma consulta médica.
                </Text>

                {carregando ? (
                    <ActivityIndicator
                        size="large"
                        color="#2F80ED"
                        style={styles.carregamento}
                    />
                ) : (
                    <>
                        {aviso ? (
                            <Text style={styles.mensagem}>
                                {aviso}
                            </Text>
                        ) : null}

                        <View style={styles.lista}>

                            {/* Apenas usuários logados visualizam
                                a recomendação residencial. */}
                            {usuarioLogado && cartao(
                                'UBS próxima à sua residência:',
                                pertoDeCasa,
                                'casa'
                            )}

                            {/* Disponível para todos os usuários. */}
                            {cartao(
                                'UBS próxima à sua localização atual:',
                                pertoDeMim,
                                'atual'
                            )}

                        </View>

                        {usuarioLogado && temResidencia && (
                            <View style={styles.creditos}>
                                <Text style={styles.creditosTexto}>
                                    Para localizar sua residência, o endereço cadastrado é consultado por um serviço de mapas.
                                </Text>

                                <Link
                                    href="https://www.geoapify.com/"
                                    target="_blank"
                                    style={styles.creditosLink}
                                >
                                    Powered by Geoapify
                                </Link>

                                <Link
                                    href="https://www.openstreetmap.org/copyright"
                                    target="_blank"
                                    style={styles.creditosLink}
                                >
                                    © OpenStreetMap contributors
                                </Link>
                            </View>
                        )}

                        {usuarioLogado &&
                            pertoDeCasa &&
                            pertoDeMim &&
                            pertoDeCasa.unidade.cnes ===
                            pertoDeMim.unidade.cnes && (
                            <Text style={styles.mensagem}>
                                A mesma UBS é a mais próxima das duas origens.
                            </Text>
                        )}

                        <View style={styles.orientacao}>
                            <Text style={styles.orientacaoTitulo}>
                                O que fazer agora?
                            </Text>

                            <Text style={styles.orientacaoTexto}>
                                • Procure a unidade indicada para receber avaliação profissional.
                            </Text>

                            <Text style={styles.orientacaoTexto}>
                                • Leve um documento de identificação e o Cartão do SUS.
                            </Text>
                        </View>
                    </>
                )}
            </ScrollView>

            <NavigationBar resultadoCor={resultadoCor} />
        </View>
    )
}

const styles = StyleSheet.create({
    tela: {
        flex: 1,
        backgroundColor: '#FFFFFF'
    },

    conteudo: {
        paddingHorizontal: 14,
        paddingBottom: 28,
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center'
    },

    titulo: {
        fontSize: 20,
        fontWeight: '700',
        textAlign: 'center',
        color: '#17365D',
        marginTop: 6
    },

    sintoma: {
        textAlign: 'center',
        fontSize: 17,
        color: '#222',
        marginTop: 12,
        marginBottom: 12
    },

    aviso: {
        backgroundColor: '#B7EED3',
        color: '#245244',
        textAlign: 'center',
        borderRadius: 6,
        padding: 12,
        fontWeight: '600',
        marginHorizontal: 28,
        marginBottom: 20
    },

    carregamento: {
        marginTop: 44
    },

    lista: {
        borderWidth: 1,
        borderColor: '#B7B7B7',
        borderRadius: 18,
        padding: 16,
        marginBottom: 14
    },

    grupo: {
        marginBottom: 12
    },

    rotulo: {
        fontSize: 15,
        color: '#2F80ED',
        fontWeight: '700',
        marginBottom: 8
    },

    card: {
        borderWidth: 1,
        borderColor: '#A8A8A8',
        borderRadius: 18,
        padding: 12,
        minHeight: 112,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14
    },

    cardTexto: {
        flex: 1
    },

    nome: {
        fontWeight: '700',
        fontSize: 16,
        color: '#1A1A1A'
    },

    subtexto: {
        fontSize: 13,
        color: '#444',
        marginTop: 3
    },

    distancia: {
        fontWeight: '700',
        fontSize: 13,
        color: '#222',
        marginTop: 4
    },

    mensagem: {
        fontSize: 13,
        color: '#8D3F2B',
        lineHeight: 19,
        marginBottom: 12
    },

    link: {
        fontSize: 14,
        color: '#1765A3',
        fontWeight: '700',
        marginBottom: 12
    },

    creditos: {
        alignItems: 'center',
        marginBottom: 12,
        gap: 3
    },

    creditosTexto: {
        fontSize: 12,
        color: '#555',
        textAlign: 'center'
    },

    creditosLink: {
        fontSize: 12,
        color: '#1765A3'
    },

    orientacao: {
        borderWidth: 1,
        borderColor: '#B7B7B7',
        borderRadius: 18,
        padding: 18,
        marginTop: 4
    },

    orientacaoTitulo: {
        textAlign: 'center',
        fontWeight: '700',
        fontSize: 16,
        marginBottom: 12
    },

    orientacaoTexto: {
        fontSize: 14,
        color: '#222',
        lineHeight: 23
    },
})


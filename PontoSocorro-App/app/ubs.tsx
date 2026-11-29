import { useEffect, useState } from 'react'
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Linking,
    Alert,
    Platform,
} from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import * as Location from 'expo-location'
import api from '@/utils/api'
import { AppHeader } from '@/components/AppHeader'
import { NavigationBar } from '@/components/NavigationBar'
import { UnidadeMapa } from '@/components/UnidadeMapa'
import { Coordenadas, Endereco, enderecoCompleto, urlDaRota } from '@/utils/localizacao'

type Estabelecimento = {
    cnes: string
    tipo: string
    nome: string
    horarioDeAtendimento: string
    telefone: string
    aberto: boolean | null
    coordenadas: Coordenadas | null
    endereco: Endereco
    servicos: string[]
    equipamentos: string[]
}

type Rota = {
    coordenadas: Coordenadas[]
    distanciaKm: number
    duracaoMin: number
}

function corrigirTexto(texto: string): string {
    if (!texto) return ''
    if (!texto.includes('Ã') && !texto.includes('Â')) return texto
    try {
        return decodeURIComponent(escape(texto))
    } catch {
        return texto
    }
}

function corrigirDados(dados: Estabelecimento): Estabelecimento {
    return {
        ...dados,
        nome: corrigirTexto(dados.nome),
        tipo: corrigirTexto(dados.tipo),
        horarioDeAtendimento: corrigirTexto(dados.horarioDeAtendimento),
        telefone: corrigirTexto(dados.telefone),
        endereco: {
            ...dados.endereco,
            rua: corrigirTexto(dados.endereco.rua),
            bairro: corrigirTexto(dados.endereco.bairro),
            municipio: corrigirTexto(dados.endereco.municipio),
            complemento: dados.endereco.complemento
                ? corrigirTexto(dados.endereco.complemento)
                : null,
        },
        servicos: dados.servicos.map(corrigirTexto),
        equipamentos: dados.equipamentos.map(corrigirTexto),
    }
}

function iconeServico(nome: string) {
    const texto = nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

    if (texto.includes('pediatr') || texto.includes('infantil')) return 'people-outline' as const
    if (texto.includes('odont') || texto.includes('dent')) return 'happy-outline' as const
    if (texto.includes('vacin') || texto.includes('imuniz')) return 'shield-checkmark-outline' as const
    if (texto.includes('curativ') || texto.includes('ferida')) return 'bandage-outline' as const
    if (texto.includes('enferm')) return 'medical-outline' as const
    if (texto.includes('ginec') || texto.includes('mulher')) return 'female-outline' as const
    if (texto.includes('gestant') || texto.includes('pre-natal')) return 'heart-outline' as const
    if (texto.includes('psicolog') || texto.includes('saude mental')) return 'chatbubbles-outline' as const
    if (texto.includes('nutri')) return 'nutrition-outline' as const
    if (texto.includes('fisioterap') || texto.includes('reabilit')) return 'body-outline' as const
    if (texto.includes('farmac') || texto.includes('medicament')) return 'medkit-outline' as const
    if (texto.includes('laborator') || texto.includes('coleta')) return 'flask-outline' as const
    if (texto.includes('exame') || texto.includes('teste')) return 'document-text-outline' as const
    if (texto.includes('consulta') || texto.includes('clinico')) return 'person-outline' as const
    if (texto.includes('urgencia') || texto.includes('emergencia')) return 'alert-circle-outline' as const
    if (texto.includes('cirurg')) return 'cut-outline' as const

    return 'medkit-outline' as const
}

function iconeEquipamento(nome: string) {
    const texto = nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

    if (texto.includes('eletrocardio') || texto.includes('ecg')) return 'pulse-outline' as const
    if (texto.includes('ultrassom') || texto.includes('ultrasson')) return 'scan-outline' as const
    if (texto.includes('raio') || texto.includes('radiograf')) return 'scan-outline' as const
    if (texto.includes('tomograf')) return 'scan-outline' as const
    if (texto.includes('ressonancia')) return 'scan-outline' as const
    if (texto.includes('desfibril')) return 'heart-outline' as const
    if (texto.includes('oxigen') || texto.includes('respirador') || texto.includes('ventilador')) return 'fitness-outline' as const
    if (texto.includes('termometro')) return 'thermometer-outline' as const
    if (texto.includes('balanca')) return 'scale-outline' as const
    if (texto.includes('microscop')) return 'flask-outline' as const
    if (texto.includes('cadeira de rodas')) return 'accessibility-outline' as const
    if (texto.includes('maca') || texto.includes('leito') || texto.includes('cama')) return 'bed-outline' as const
    if (texto.includes('computador') || texto.includes('monitor')) return 'desktop-outline' as const

    return 'hardware-chip-outline' as const
}

export default function Ubs() {
    const { cnes, origem, resultadoCor } = useLocalSearchParams<{
        cnes: string
        origem?: string
        resultadoCor?: string
    }>()

    const [dados, setDados] = useState<Estabelecimento | null>(null)
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState<string | null>(null)

    const [statusAberto, setStatusAberto] = useState<boolean | null>(null)

    const [origemEscolhida, setOrigemEscolhida] = useState<'atual' | 'casa'>(origem === 'casa' ? 'casa' : 'atual')
    const [posicaoAtual, setPosicaoAtual] = useState<Coordenadas | null>(null)
    const [posicaoCasa, setPosicaoCasa] = useState<Coordenadas | null>(null)
    const [enderecoCasa, setEnderecoCasa] = useState<Endereco | null>(null)
    const [rota, setRota] = useState<Rota | null>(null)
    const [localizando, setLocalizando] = useState(false)
    const [avisoMapa, setAvisoMapa] = useState('')

    useEffect(() => {
        let ativo = true

        setCarregando(true)
        setErro(null)
        setDados(null)
        setStatusAberto(null)

        async function buscarEstabelecimento() {
            if (!cnes) {
                setErro('CNES não informado')
                setCarregando(false)
                return
            }

            try {
                const response = await api.get<Estabelecimento>(
                    `/api/estabelecimentos/${cnes}`
                )

                if (!ativo) return

                setDados(corrigirDados(response.data))

                setStatusAberto(
                    typeof response.data.aberto === 'boolean'
                        ? response.data.aberto
                        : null
                )
            } catch {
                if (ativo) {
                    setErro('Não foi possível carregar as informações da unidade')
                }
            } finally {
                if (ativo) setCarregando(false)
            }
        }

        buscarEstabelecimento()

        return () => {
            ativo = false
        }
    }, [cnes])

    // Atualiza somente o indicador de funcionamento,
    // sem recarregar os dados do mapa ou recalcular a rota.
    const cnesCarregado = dados?.cnes

    useEffect(() => {
        if (!cnesCarregado) return

        let ativo = true
        let consultando = false

        async function atualizarStatus() {
            if (consultando) return

            consultando = true

            try {
                const resposta = await api.get<Estabelecimento>(
                    `/api/estabelecimentos/${cnesCarregado}`,
                    { timeout: 15000 }
                )

                if (ativo) {
                    setStatusAberto(
                        typeof resposta.data.aberto === 'boolean'
                            ? resposta.data.aberto
                            : null
                    )
                }
            } catch {
                if (ativo) setStatusAberto(null)
            } finally {
                consultando = false
            }
        }

        const intervalo = setInterval(atualizarStatus, 60000)

        return () => {
            ativo = false
            clearInterval(intervalo)
        }
    }, [cnesCarregado])

    useEffect(() => {
        let ativo = true

        async function localizarOrigem() {
            setLocalizando(true)
            setAvisoMapa('')
            setRota(null)

            if (origemEscolhida === 'atual') {
                try {
                    const permissao = await Location.requestForegroundPermissionsAsync()
                    if (!permissao.granted) throw new Error('Permissão negada')

                    const posicao = await Location.getCurrentPositionAsync({
                        accuracy: Location.Accuracy.Balanced,
                    })

                    if (ativo) setPosicaoAtual(posicao.coords)
                } catch {
                    if (ativo) {
                        setPosicaoAtual(null)
                        setAvisoMapa('Localização atual indisponível. O mapa ainda mostra a unidade.')
                    }
                }
            } else {
                try {
                    const perfil = await api.get<{ endereco: Endereco }>('/api/usuario/perfil')

                    if (ativo) setEnderecoCasa(perfil.data.endereco)

                    let coordenadas: Coordenadas | null = null

                    try {
                        const resposta = await api.get<Coordenadas>('/api/usuario/perfil/coordenadas')
                        coordenadas = resposta.data
                    } catch {
                        const permissao = await Location.requestForegroundPermissionsAsync()

                        if (permissao.granted) {
                            const locais = await Location.geocodeAsync(
                                enderecoCompleto(perfil.data.endereco)
                            )

                            if (locais[0]) coordenadas = locais[0]
                        }
                    }

                    if (ativo) {
                        setPosicaoCasa(coordenadas)

                        if (!coordenadas) {
                            setAvisoMapa('Não foi possível localizar a residência no mapa. A rota ainda pode ser aberta pelo endereço.')
                        }
                    }
                } catch {
                    if (ativo) {
                        setPosicaoCasa(null)
                        setAvisoMapa('Entre na conta e confira o endereço no perfil para ver a rota da residência.')
                    }
                }
            }

            if (ativo) setLocalizando(false)
        }

        localizarOrigem()

        return () => {
            ativo = false
        }
    }, [origemEscolhida])

    const pontoOrigem = origemEscolhida === 'atual' ? posicaoAtual : posicaoCasa
    const destino = dados?.coordenadas

    useEffect(() => {
        let ativo = true
        setRota(null)

        // A versão web exibe uma prévia da unidade.
        // O trajeto completo pode ser aberto no Google Maps.
        if (Platform.OS === 'web') return

        if (dados && pontoOrigem && destino) {
            api.get<Rota>(`/api/estabelecimentos/${dados.cnes}/rota`, {
                params: {
                    origemLatitude: pontoOrigem.latitude,
                    origemLongitude: pontoOrigem.longitude,
                },
            }).then((resposta) => {
                if (ativo) setRota(resposta.data)
            }).catch(() => {
                // Se o serviço de rotas estiver indisponível,
                // mostramos somente a linha reta de referência.
            })
        }

        return () => {
            ativo = false
        }
    }, [dados, destino, pontoOrigem])

    function ligar() {
        if (dados?.telefone) {
            Linking.openURL(`tel:${dados.telefone.replace(/\D/g, '')}`)
        }
    }

    async function abrirRota() {
        if (!dados) return

        const pontoDestino = dados.coordenadas

        const destinoMapa = pontoDestino
            ? `${pontoDestino.latitude},${pontoDestino.longitude}`
            : enderecoCompleto(dados.endereco)

        const ponto = origemEscolhida === 'atual' ? posicaoAtual : posicaoCasa

        const origemMapa = ponto
            ? `${ponto.latitude},${ponto.longitude}`
            : origemEscolhida === 'casa' && enderecoCasa
                ? enderecoCompleto(enderecoCasa)
                : undefined

        try {
            await Linking.openURL(urlDaRota(destinoMapa, origemMapa))
        } catch {
            Alert.alert(
                'Não foi possível abrir o mapa',
                'Confira se o Google Maps ou um navegador está instalado.'
            )
        }
    }

    if (carregando) {
        return (
            <View style={styles.centro}>
                <ActivityIndicator size="large" color="#2F80ED" />
            </View>
        )
    }

    if (erro || !dados) {
        return (
            <View style={styles.centro}>
                <Text style={styles.textoErro}>
                    {erro || 'Unidade não encontrada'}
                </Text>
            </View>
        )
    }

    const pontosVisiveis = rota?.coordenadas?.length
        ? rota.coordenadas
        : [dados.coordenadas, pontoOrigem].filter(
            (p): p is Coordenadas => !!p
        )

    const limites = pontosVisiveis.reduce((acc, ponto) => ({
        latitudeMin: Math.min(acc.latitudeMin, ponto.latitude),
        latitudeMax: Math.max(acc.latitudeMax, ponto.latitude),
        longitudeMin: Math.min(acc.longitudeMin, ponto.longitude),
        longitudeMax: Math.max(acc.longitudeMax, ponto.longitude),
    }), {
        latitudeMin: Infinity,
        latitudeMax: -Infinity,
        longitudeMin: Infinity,
        longitudeMax: -Infinity,
    })

    const {
        latitudeMin,
        latitudeMax,
        longitudeMin,
        longitudeMax,
    } = limites

    const regiao = pontosVisiveis.length ? {
        latitude: (latitudeMin + latitudeMax) / 2,
        longitude: (longitudeMin + longitudeMax) / 2,
        latitudeDelta: Math.max((latitudeMax - latitudeMin) * 1.5, 0.012),
        longitudeDelta: Math.max((longitudeMax - longitudeMin) * 1.5, 0.012),
    } : null

    return (
        <View style={styles.container}>
            <AppHeader voltar />

            <ScrollView contentContainerStyle={styles.conteudo}>
                <Text style={styles.tituloPagina}>
                    Informações da Unidade
                </Text>

                <View style={styles.card}>
                    <View style={styles.cardTopo}>
                        <View style={styles.iconeUnidade}>
                            <Ionicons
                                name="medkit-outline"
                                size={46}
                                color="#111111"
                            />
                        </View>

                        <View style={styles.infoUnidade}>
                            <Text style={styles.nomeUnidade}>
                                {dados.nome}
                            </Text>

                            <Text style={styles.tipoUnidade}>
                                {dados.tipo}
                            </Text>

                            <Text style={styles.enderecoTexto}>
                                {dados.endereco.rua}, {dados.endereco.numero}, {dados.endereco.bairro}
                            </Text>
                        </View>

                        <View style={styles.acoesUnidade}>
                            <View style={[
                                styles.badge,
                                statusAberto === true
                                    ? styles.badgeAberto
                                    : statusAberto === false
                                        ? styles.badgeFechado
                                        : styles.badgeIndisponivel,
                            ]}>
                                <Text style={[
                                    styles.badgeTexto,
                                    statusAberto === true
                                        ? styles.badgeTextoAberto
                                        : statusAberto === false
                                            ? styles.badgeTextoFechado
                                            : styles.badgeTextoIndisponivel,
                                ]}>
                                    {statusAberto === true
                                        ? 'Aberto'
                                        : statusAberto === false
                                            ? 'Fechado'
                                            : 'Horário indisponível'}
                                </Text>
                            </View>

                            {dados.telefone ? (
                                <TouchableOpacity
                                    style={styles.botaoLigar}
                                    onPress={ligar}
                                    accessibilityRole="button"
                                >
                                    <Text style={styles.botaoLigarTexto}>
                                        Ligar
                                    </Text>
                                </TouchableOpacity>
                            ) : null}
                        </View>
                    </View>
                </View>

                <View style={styles.secao}>
                    <Text style={styles.secaoTitulo}>
                        Localização e rota
                    </Text>

                    <View style={styles.origens}>
                        <TouchableOpacity
                            style={[
                                styles.opcaoOrigem,
                                origemEscolhida === 'atual' && styles.opcaoSelecionada,
                            ]}
                            onPress={() => setOrigemEscolhida('atual')}
                        >
                            <Text style={styles.textoOrigem}>
                                De onde estou
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.opcaoOrigem,
                                origemEscolhida === 'casa' && styles.opcaoSelecionada,
                            ]}
                            onPress={() => setOrigemEscolhida('casa')}
                        >
                            <Text style={styles.textoOrigem}>
                                Da residência
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {regiao && dados.coordenadas ? (
                        <TouchableOpacity
                            onPress={abrirRota}
                            accessibilityRole="button"
                            accessibilityLabel="Abrir rota para esta unidade no Google Maps"
                        >
                            <UnidadeMapa
                                destino={dados.coordenadas}
                                origem={pontoOrigem}
                                rota={rota?.coordenadas || null}
                                regiao={regiao}
                                nome={dados.nome}
                            />

                            <Text style={styles.abrirMapa}>
                                Toque no mapa para abrir a rota no Google Maps
                            </Text>
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity
                            style={styles.mapaIndisponivel}
                            onPress={abrirRota}
                        >
                            <Text>
                                Mapa indisponível. Toque para abrir o endereço no Google Maps.
                            </Text>
                        </TouchableOpacity>
                    )}

                    {localizando && (
                        <ActivityIndicator color="#2F80ED" />
                    )}

                    {avisoMapa ? (
                        <Text style={styles.legendaMapa}>
                            {avisoMapa}
                        </Text>
                    ) : null}

                    {Platform.OS === 'web' ? (
                        <Text style={styles.legendaMapa}>
                            Prévia da unidade. Toque no mapa para ver a rota pelas ruas no Google Maps.
                        </Text>
                    ) : rota ? (
                        <View>
                            <Text style={styles.legendaMapa}>
                                Trajeto pelas ruas: {rota.distanciaKm.toFixed(1)} km · cerca de {rota.duracaoMin} min
                            </Text>

                            <Text
                                style={styles.creditosMapa}
                                accessibilityRole="link"
                                onPress={() => Linking.openURL('https://www.geoapify.com/')}
                            >
                                Powered by Geoapify
                            </Text>

                            <Text
                                style={styles.creditosMapa}
                                accessibilityRole="link"
                                onPress={() => Linking.openURL('https://www.openstreetmap.org/copyright')}
                            >
                                © OpenStreetMap contributors
                            </Text>
                        </View>
                    ) : pontoOrigem && dados.coordenadas ? (
                        <Text style={styles.legendaMapa}>
                            Linha tracejada em linha reta. Trajeto pelas ruas ainda não disponível.
                        </Text>
                    ) : null}
                </View>

                {dados.servicos.length > 0 && (
                    <View style={styles.secao}>
                        <Text style={styles.secaoTitulo}>
                            Serviços disponíveis
                        </Text>

                        <View style={styles.grid}>
                            {dados.servicos.map((servico) => (
                                <View
                                    key={servico}
                                    style={styles.gridItem}
                                >
                                    <Ionicons
                                        name={iconeServico(servico)}
                                        size={18}
                                        color="#555555"
                                    />

                                    <Text style={styles.gridItemTexto}>
                                        {servico}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {dados.equipamentos.length > 0 && (
                    <View style={styles.secao}>
                        <Text style={[
                            styles.secaoTitulo,
                            styles.tituloAzul,
                        ]}>
                            Equipamentos
                        </Text>

                        <View style={styles.grid}>
                            {dados.equipamentos.map((equipamento) => (
                                <View
                                    key={equipamento}
                                    style={styles.equipamentoItem}
                                >
                                    <Ionicons
                                        name={iconeEquipamento(equipamento)}
                                        size={22}
                                        color="#111111"
                                    />

                                    <Text style={styles.equipamentoTexto}>
                                        {equipamento}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                <View style={styles.secao}>
                    <Text style={[
                        styles.secaoTitulo,
                        styles.tituloAzul,
                    ]}>
                        Horário de atendimento
                    </Text>

                    <View style={styles.horarioBox}>
                        <Ionicons
                            name="time-outline"
                            size={20}
                            color="#2F80ED"
                        />

                        <Text style={styles.horarioTexto}>
                            {dados.horarioDeAtendimento}
                        </Text>
                    </View>
                </View>
            </ScrollView>

            <NavigationBar resultadoCor={resultadoCor} />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },

    conteudo: {
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
        paddingBottom: 20,
    },

    tituloPagina: {
        textAlign: 'center',
        fontSize: 20,
        fontWeight: '700',
        color: '#17365D',
        marginTop: 8,
    },

    centro: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },

    textoErro: {
        fontSize: 16,
        color: '#E74C3C',
        paddingHorizontal: 24,
        textAlign: 'center',
    },

    header: {
        backgroundColor: '#2F80ED',
        paddingTop: 50,
        paddingBottom: 20,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    headerTitulo: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },

    card: {
        backgroundColor: '#fff',
        marginHorizontal: 12,
        marginTop: 12,
        marginBottom: 14,
        borderRadius: 16,
        paddingHorizontal: 10,
        paddingVertical: 14,
    },

    cardTopo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    iconeUnidade: {
        width: 58,
        height: 58,
        justifyContent: 'center',
        alignItems: 'center',
    },

    infoUnidade: {
        flex: 1,
    },

    nomeUnidade: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1A1A1A',
    },

    tipoUnidade: {
        fontSize: 13,
        color: '#666',
        marginTop: 2,
    },

    enderecoTexto: {
        fontSize: 13,
        color: '#666',
        marginTop: 4,
    },

    acoesUnidade: {
        alignItems: 'center',
        gap: 12,
        minWidth: 62,
    },

    badge: {
        paddingHorizontal: 9,
        paddingVertical: 5,
        borderRadius: 7,
        maxWidth: 105,
    },

    badgeAberto: {
        backgroundColor: '#E4F7E9',
    },

    badgeFechado: {
        backgroundColor: '#FBE4E4',
    },

    badgeIndisponivel: {
        backgroundColor: '#EEEEEE',
    },

    badgeTexto: {
        fontSize: 12,
        fontWeight: '600',
        textAlign: 'center',
    },

    badgeTextoAberto: {
        color: '#219653',
    },

    badgeTextoFechado: {
        color: '#B91C1C',
    },

    badgeTextoIndisponivel: {
        color: '#555555',
    },

    botaoLigar: {
        borderWidth: 1,
        borderColor: '#2F80ED',
        borderRadius: 14,
        paddingVertical: 5,
        paddingHorizontal: 16,
    },

    botaoLigarTexto: {
        color: '#2F80ED',
        fontWeight: '600',
    },

    secao: {
        marginHorizontal: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#B7B7B7',
        borderRadius: 18,
        backgroundColor: '#FFFFFF',
        padding: 14,
    },

    secaoTitulo: {
        fontSize: 14,
        fontWeight: '700',
        color: '#256752',
        marginBottom: 12,
    },

    tituloAzul: {
        color: '#2F80ED',
    },

    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 7,
    },

    gridItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#B7B7B7',
        borderRadius: 5,
        paddingVertical: 7,
        paddingHorizontal: 5,
        gap: 4,
        width: '31%',
        minHeight: 45,
    },

    gridItemTexto: {
        fontSize: 11,
        color: '#333',
        flexShrink: 1,
    },

    equipamentoItem: {
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#D5EAF8',
        borderWidth: 1,
        borderColor: '#69B6F3',
        borderRadius: 2,
        paddingVertical: 7,
        paddingHorizontal: 5,
        gap: 4,
        width: '31%',
        minHeight: 58,
    },

    equipamentoTexto: {
        fontSize: 11,
        color: '#111111',
        textAlign: 'center',
        flexShrink: 1,
    },

    horarioBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 12,
        gap: 8,
    },

    horarioTexto: {
        fontSize: 13,
        color: '#333',
    },

    origens: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 10,
    },

    opcaoOrigem: {
        flex: 1,
        padding: 10,
        backgroundColor: '#D9E3ED',
        borderRadius: 8,
        alignItems: 'center',
    },

    opcaoSelecionada: {
        backgroundColor: '#2F80ED',
    },

    textoOrigem: {
        color: '#1A1A1A',
        fontWeight: '600',
    },

    mapa: {
        height: 230,
        borderRadius: 12,
    },

    mapaIndisponivel: {
        padding: 24,
        backgroundColor: '#E3E9F0',
        borderRadius: 12,
    },

    abrirMapa: {
        color: '#2369AA',
        fontWeight: '700',
        marginTop: 8,
    },

    legendaMapa: {
        color: '#555',
        fontSize: 12,
        lineHeight: 18,
        marginTop: 8,
    },

    creditosMapa: {
        color: '#555555',
        fontSize: 10,
        textDecorationLine: 'underline',
        marginTop: 4,
    },
})

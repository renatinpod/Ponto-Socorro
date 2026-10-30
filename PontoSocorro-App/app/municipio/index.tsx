import api from '@/utils/api'
import { confirmar, mostrarAlerta } from '@/utils/alerta'
import { corrigirTexto } from '@/utils/texto'
import { useMunicipio } from '@/contexts/MunicipioContext'
import { router, useFocusEffect } from 'expo-router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
    ActivityIndicator,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    useWindowDimensions,
    View,
} from 'react-native'

type Unidade = {
    cnes: string
    tipo: string
    nome: string
    horarioDeAtendimento: string | null
    telefone: string | null
    latitude: number | null
    longitude: number | null
    endereco: {
        rua: string
        numero: string
        bairro: string
    }
}

type Filtro = 'todas' | 'ubs' | 'hospital'
type Variante = 'primario' | 'contorno' | 'perigo' | 'discreto'

const normalizar = (valor: string) =>
    valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const semMapa = (unidade: Unidade) => unidade.latitude == null || unidade.longitude == null

function Botao({ rotulo, onPress, variante = 'contorno' }: {
    rotulo: string
    onPress: () => void
    variante?: Variante
}) {
    const estilo = estilosBotao[variante]
    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="button"
            style={(estado: any) => [
                styles.botao,
                estilo.base,
                estado.hovered && estilo.hover,
                estado.pressed && styles.botaoPressionado,
            ]}
        >
            <Text style={[styles.botaoTexto, estilo.texto]}>{rotulo}</Text>
        </Pressable>
    )
}

function Chip({ rotulo, ativo, onPress }: { rotulo: string; ativo: boolean; onPress: () => void }) {
    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="button"
            style={(estado: any) => [
                styles.chip,
                ativo && styles.chipAtivo,
                !ativo && estado.hovered && styles.chipHover,
            ]}
        >
            <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>{rotulo}</Text>
        </Pressable>
    )
}

function Indicador({ valor, rotulo, cor }: { valor: number; rotulo: string; cor: string }) {
    return (
        <View style={styles.indicador}>
            <View style={[styles.indicadorFaixa, { backgroundColor: cor }]} />
            <Text style={styles.indicadorValor}>{valor}</Text>
            <Text style={styles.indicadorRotulo}>{rotulo}</Text>
        </View>
    )
}

function Selo({ tipo }: { tipo: string }) {
    const hospital = tipo === 'Hospital'
    return (
        <View style={[styles.selo, hospital ? styles.seloHospital : styles.seloUbs]}>
            <Text style={[styles.seloTexto, hospital ? styles.seloTextoHospital : styles.seloTextoUbs]}>
                {hospital ? 'Hospital' : 'UBS'}
            </Text>
        </View>
    )
}

export default function PainelMunicipio() {
    const { municipio, token, carregando: carregandoSessao, logoutMunicipio } = useMunicipio()
    const { width } = useWindowDimensions()
    const larga = width >= 900

    const [unidades, setUnidades] = useState<Unidade[]>([])
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState<string | null>(null)
    const [busca, setBusca] = useState('')
    const [filtro, setFiltro] = useState<Filtro>('todas')

    useEffect(() => {
        if (!carregandoSessao && !token) {
            router.replace('/municipio/login')
        }
    }, [carregandoSessao, token])

    const sessaoExpirada = useCallback(async () => {
        await logoutMunicipio()
        router.replace('/municipio/login')
    }, [logoutMunicipio])

    const carregar = useCallback(async () => {
        if (!token) return
        setErro(null)
        try {
            const resposta = await api.get<Unidade[]>('/api/municipio/unidades')
            setUnidades(resposta.data.map((unidade) => ({
                ...unidade,
                nome: corrigirTexto(unidade.nome),
                tipo: corrigirTexto(unidade.tipo),
                horarioDeAtendimento: unidade.horarioDeAtendimento ? corrigirTexto(unidade.horarioDeAtendimento) : null,
                endereco: {
                    ...unidade.endereco,
                    rua: corrigirTexto(unidade.endereco.rua),
                    bairro: corrigirTexto(unidade.endereco.bairro),
                },
            })))
        } catch (error: any) {
            const status = error.response?.status
            if (status === 401 || status === 403) {
                await sessaoExpirada()
                return
            }
            setErro('Não foi possível carregar as unidades. Tente novamente.')
        } finally {
            setCarregando(false)
        }
    }, [token, sessaoExpirada])

    useFocusEffect(useCallback(() => {
        carregar()
    }, [carregar]))

    async function excluir(unidade: Unidade) {
        const confirmado = await confirmar(
            'Excluir unidade',
            `Excluir "${unidade.nome}" (CNES ${unidade.cnes})? Essa ação não pode ser desfeita.`,
            'Excluir'
        )
        if (!confirmado) return

        try {
            await api.delete(`/api/municipio/unidades/${unidade.cnes}`)
            setUnidades((atual) => atual.filter((item) => item.cnes !== unidade.cnes))
        } catch (error: any) {
            const status = error.response?.status
            if (status === 401 || status === 403) {
                await sessaoExpirada()
                return
            }
            mostrarAlerta('Erro', error.response?.data?.error || 'Não foi possível excluir a unidade.')
        }
    }

    function editar(unidade: Unidade) {
        router.push({ pathname: '/municipio/unidade', params: { cnes: unidade.cnes } })
    }

    async function sair() {
        await logoutMunicipio()
        router.replace('/login')
    }

    const visiveis = useMemo(() => {
        const termo = normalizar(busca.trim())
        return unidades.filter((unidade) => {
            if (filtro === 'hospital' && unidade.tipo !== 'Hospital') return false
            if (filtro === 'ubs' && unidade.tipo === 'Hospital') return false
            if (!termo) return true
            const texto = `${unidade.nome} ${unidade.cnes} ${unidade.endereco.rua} ${unidade.endereco.bairro}`
            return normalizar(texto).includes(termo)
        })
    }, [unidades, busca, filtro])

    const totalHospitais = unidades.filter((unidade) => unidade.tipo === 'Hospital').length
    const totalSemMapa = unidades.filter(semMapa).length

    if (carregandoSessao || (token && carregando)) {
        return (
            <View style={styles.centro}>
                <ActivityIndicator size="large" color="#2F80ED" />
            </View>
        )
    }

    return (
        <View style={styles.pagina}>
            <View style={styles.topo}>
                <View style={styles.topoInterno}>
                    <Image
                        source={require('../../assets/images/LogoPontoSocorro.png')}
                        style={styles.logo}
                        resizeMode="contain"
                        accessibilityLabel="Ponto Socorro"
                    />
                    <View style={styles.topoDireita}>
                        {municipio && larga && (
                            <Text style={styles.topoMunicipio}>{municipio.nome} - {municipio.uf}</Text>
                        )}
                        <Botao rotulo="Alterar senha" variante="discreto" onPress={() => router.push('/municipio/senha' as any)} />
                        <Botao rotulo="Sair" variante="discreto" onPress={sair} />
                    </View>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scroll}>
                <View style={styles.conteudo}>

                    <View style={[styles.cabecalho, larga && styles.cabecalhoLargo]}>
                        <View style={styles.cabecalhoTextos}>
                            <Text style={styles.titulo}>Painel do município</Text>
                            <Text style={styles.subtitulo}>
                                Gerencie as unidades de saúde, serviços e equipamentos
                                {municipio ? ` de ${municipio.nome}` : ''}.
                            </Text>
                        </View>
                        <Botao
                            rotulo="+ Nova unidade"
                            variante="primario"
                            onPress={() => router.push('/municipio/unidade')}
                        />
                    </View>

                    <View style={styles.indicadores}>
                        <Indicador valor={unidades.length} rotulo="Unidades cadastradas" cor="#2F80ED" />
                        <Indicador valor={unidades.length - totalHospitais} rotulo="Unidades básicas" cor="#389BD6" />
                        <Indicador valor={totalHospitais} rotulo="Hospitais" cor="#6C5CE7" />
                        <Indicador
                            valor={totalSemMapa}
                            rotulo="Sem localização no mapa"
                            cor={totalSemMapa > 0 ? '#E67E22' : '#27AE60'}
                        />
                    </View>

                    <View style={styles.barraFerramentas}>
                        <TextInput
                            style={styles.busca}
                            placeholder="Buscar por nome, CNES, rua ou bairro"
                            placeholderTextColor="#7D7D7D"
                            value={busca}
                            onChangeText={setBusca}
                            accessibilityLabel="Buscar unidades"
                        />
                        <View style={styles.chips}>
                            <Chip rotulo="Todas" ativo={filtro === 'todas'} onPress={() => setFiltro('todas')} />
                            <Chip rotulo="Unidades básicas" ativo={filtro === 'ubs'} onPress={() => setFiltro('ubs')} />
                            <Chip rotulo="Hospitais" ativo={filtro === 'hospital'} onPress={() => setFiltro('hospital')} />
                        </View>
                    </View>

                    {erro && (
                        <View style={styles.caixaErro}>
                            <Text style={styles.textoErro}>{erro}</Text>
                            <Botao rotulo="Tentar novamente" variante="perigo" onPress={carregar} />
                        </View>
                    )}

                    {!erro && unidades.length === 0 && (
                        <View style={styles.vazio}>
                            <Text style={styles.vazioTitulo}>Nenhuma unidade cadastrada ainda</Text>
                            <Text style={styles.vazioTexto}>Clique em "Nova unidade" para cadastrar a primeira.</Text>
                        </View>
                    )}

                    {!erro && unidades.length > 0 && visiveis.length === 0 && (
                        <View style={styles.vazio}>
                            <Text style={styles.vazioTitulo}>Nenhuma unidade encontrada</Text>
                            <Text style={styles.vazioTexto}>Tente outro termo ou troque o filtro.</Text>
                        </View>
                    )}

                    {visiveis.length > 0 && (
                        <Text style={styles.contador}>
                            Mostrando {visiveis.length} de {unidades.length} unidades
                        </Text>
                    )}

                    {visiveis.length > 0 && larga && (
                        <View style={styles.tabela}>
                            <View style={styles.tabelaCabecalho}>
                                <Text style={[styles.th, styles.colNome]}>Unidade</Text>
                                <Text style={[styles.th, styles.colTipo]}>Tipo</Text>
                                <Text style={[styles.th, styles.colEndereco]}>Endereço</Text>
                                <Text style={[styles.th, styles.colHorario]}>Atendimento</Text>
                                <Text style={[styles.th, styles.colAcoes]}>Ações</Text>
                            </View>

                            {visiveis.map((unidade, indice) => (
                                <Pressable
                                    key={unidade.cnes}
                                    focusable={false}
                                    style={(estado: any) => [
                                        styles.linha,
                                        indice > 0 && styles.linhaBorda,
                                        estado.hovered && styles.linhaHover,
                                    ]}
                                >
                                    <View style={styles.colNome}>
                                        <Text style={styles.nomeUnidade} numberOfLines={2}>{unidade.nome}</Text>
                                        <Text style={styles.detalhe}>CNES {unidade.cnes}</Text>
                                        {semMapa(unidade) && (
                                            <Text style={styles.avisoMapa}>Sem localização no mapa</Text>
                                        )}
                                    </View>
                                    <View style={styles.colTipo}>
                                        <Selo tipo={unidade.tipo} />
                                    </View>
                                    <View style={styles.colEndereco}>
                                        <Text style={styles.texto} numberOfLines={2}>
                                            {unidade.endereco.rua}, {unidade.endereco.numero}
                                        </Text>
                                        <Text style={styles.detalhe}>{unidade.endereco.bairro}</Text>
                                    </View>
                                    <View style={styles.colHorario}>
                                        <Text style={styles.texto} numberOfLines={2}>
                                            {unidade.horarioDeAtendimento || 'Não informado'}
                                        </Text>
                                        {unidade.telefone ? <Text style={styles.detalhe}>{unidade.telefone}</Text> : null}
                                    </View>
                                    <View style={[styles.colAcoes, styles.acoes]}>
                                        <Botao rotulo="Editar" onPress={() => editar(unidade)} />
                                        <Botao rotulo="Excluir" variante="perigo" onPress={() => excluir(unidade)} />
                                    </View>
                                </Pressable>
                            ))}
                        </View>
                    )}

                    {visiveis.length > 0 && !larga && (
                        <View style={styles.cartoes}>
                            {visiveis.map((unidade) => (
                                <View key={unidade.cnes} style={styles.cartao}>
                                    <View style={styles.cartaoTopo}>
                                        <Text style={[styles.nomeUnidade, styles.cartaoNome]}>{unidade.nome}</Text>
                                        <Selo tipo={unidade.tipo} />
                                    </View>
                                    <Text style={styles.detalhe}>CNES {unidade.cnes}</Text>
                                    <Text style={styles.texto}>
                                        {unidade.endereco.rua}, {unidade.endereco.numero} - {unidade.endereco.bairro}
                                    </Text>
                                    <Text style={styles.detalhe}>
                                        {unidade.horarioDeAtendimento || 'Horário não informado'}
                                        {unidade.telefone ? ` · ${unidade.telefone}` : ''}
                                    </Text>
                                    {semMapa(unidade) && (
                                        <Text style={styles.avisoMapa}>Sem localização no mapa</Text>
                                    )}
                                    <View style={styles.cartaoAcoes}>
                                        <Botao rotulo="Editar" onPress={() => editar(unidade)} />
                                        <Botao rotulo="Excluir" variante="perigo" onPress={() => excluir(unidade)} />
                                    </View>
                                </View>
                            ))}
                        </View>
                    )}

                </View>
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    pagina: { flex: 1, backgroundColor: '#F3F6FA' },
    centro: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F3F6FA' },

    topo: {
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E1E8F0',
        paddingHorizontal: 24,
    },
    topoInterno: {
        width: '100%',
        maxWidth: 1100,
        alignSelf: 'center',
        height: 64,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    logo: { width: 120, height: 48 },
    topoDireita: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    topoMunicipio: { fontSize: 14, color: '#5B6B7F', fontWeight: '500' },

    scroll: { paddingVertical: 28, paddingHorizontal: 24 },
    conteudo: { width: '100%', maxWidth: 1100, alignSelf: 'center' },

    cabecalho: { gap: 14 },
    cabecalhoLargo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    cabecalhoTextos: { flexShrink: 1 },
    titulo: { fontSize: 26, fontWeight: '700', color: '#17365D' },
    subtitulo: { fontSize: 15, color: '#5B6B7F', marginTop: 4 },

    indicadores: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 24 },
    indicador: {
        flexGrow: 1,
        flexBasis: 200,
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#E1E8F0',
        paddingVertical: 16,
        paddingLeft: 22,
        paddingRight: 16,
        overflow: 'hidden',
        boxShadow: '0 1px 3px rgba(23, 54, 93, 0.06)',
    },
    indicadorFaixa: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 5 },
    indicadorValor: { fontSize: 28, fontWeight: '700', color: '#17365D' },
    indicadorRotulo: { fontSize: 13, color: '#5B6B7F', marginTop: 2 },

    barraFerramentas: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginTop: 24 },
    busca: {
        flexGrow: 1,
        flexBasis: 280,
        height: 44,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D5DEE8',
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 14,
        color: '#333333',
    },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#D5DEE8',
        backgroundColor: '#FFFFFF',
    },
    chipHover: { backgroundColor: '#EEF3F8' },
    chipAtivo: { backgroundColor: '#2E73A0', borderColor: '#2E73A0' },
    chipTexto: { fontSize: 13, fontWeight: '600', color: '#17365D' },
    chipTextoAtivo: { color: '#FFFFFF' },

    contador: { fontSize: 13, color: '#5B6B7F', marginTop: 20, marginBottom: 8 },

    tabela: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E1E8F0',
        overflow: 'hidden',
        boxShadow: '0 1px 3px rgba(23, 54, 93, 0.06)',
    },
    tabelaCabecalho: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 20,
        backgroundColor: '#F7F9FC',
        borderBottomWidth: 1,
        borderBottomColor: '#E1E8F0',
    },
    th: {
        fontSize: 12,
        fontWeight: '700',
        color: '#5B6B7F',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    linha: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 20,
        backgroundColor: '#FFFFFF',
    },
    linhaBorda: { borderTopWidth: 1, borderTopColor: '#EEF2F6' },
    linhaHover: { backgroundColor: '#F7FAFD' },

    colNome: { flex: 2.2, paddingRight: 12 },
    colTipo: { width: 100, paddingRight: 12 },
    colEndereco: { flex: 2, paddingRight: 12 },
    colHorario: { flex: 1.7, paddingRight: 12 },
    colAcoes: { width: 190 },
    acoes: { flexDirection: 'row', gap: 8 },

    nomeUnidade: { fontSize: 15, fontWeight: '700', color: '#1A1A1A' },
    texto: { fontSize: 14, color: '#333333' },
    detalhe: { fontSize: 13, color: '#6B7A8C', marginTop: 2 },
    avisoMapa: { fontSize: 12, fontWeight: '600', color: '#C0630D', marginTop: 4 },

    selo: { alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 12 },
    seloUbs: { backgroundColor: '#E3F1FB' },
    seloHospital: { backgroundColor: '#EDEAFB' },
    seloTexto: { fontSize: 12, fontWeight: '700' },
    seloTextoUbs: { color: '#1F6FA8' },
    seloTextoHospital: { color: '#5242C2' },

    cartoes: { gap: 12 },
    cartao: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E1E8F0',
        padding: 16,
        gap: 4,
    },
    cartaoTopo: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
    cartaoNome: { flex: 1 },
    cartaoAcoes: { flexDirection: 'row', gap: 8, marginTop: 10 },

    vazio: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E1E8F0',
        paddingVertical: 40,
        paddingHorizontal: 24,
        alignItems: 'center',
        marginTop: 20,
    },
    vazioTitulo: { fontSize: 17, fontWeight: '700', color: '#17365D' },
    vazioTexto: { fontSize: 14, color: '#5B6B7F', marginTop: 6, textAlign: 'center' },

    caixaErro: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        backgroundColor: '#FDECEA',
        borderWidth: 1,
        borderColor: '#F5C6C0',
        borderRadius: 12,
        padding: 14,
        marginTop: 20,
    },
    textoErro: { color: '#B03A2E', fontSize: 14, flexShrink: 1 },

    botao: {
        alignSelf: 'flex-start',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        paddingHorizontal: 18,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    botaoPressionado: { opacity: 0.85 },
    botaoTexto: { fontSize: 14, fontWeight: '600' },

    btnPrimario: { backgroundColor: '#389BD6', borderColor: '#389BD6' },
    btnPrimarioHover: { backgroundColor: '#2E87BE', borderColor: '#2E87BE' },
    txtPrimario: { color: '#FFFFFF' },

    btnContorno: { backgroundColor: '#FFFFFF', borderColor: '#2F80ED' },
    btnContornoHover: { backgroundColor: '#EAF2FE' },
    txtContorno: { color: '#2F80ED' },

    btnPerigo: { backgroundColor: '#FFFFFF', borderColor: '#E74C3C' },
    btnPerigoHover: { backgroundColor: '#FDECEA' },
    txtPerigo: { color: '#E74C3C' },

    btnDiscreto: { backgroundColor: 'transparent', borderColor: '#C9D5E2' },
    btnDiscretoHover: { backgroundColor: '#EEF3F8' },
    txtDiscreto: { color: '#17365D' },
})

const estilosBotao = {
    primario: { base: styles.btnPrimario, hover: styles.btnPrimarioHover, texto: styles.txtPrimario },
    contorno: { base: styles.btnContorno, hover: styles.btnContornoHover, texto: styles.txtContorno },
    perigo: { base: styles.btnPerigo, hover: styles.btnPerigoHover, texto: styles.txtPerigo },
    discreto: { base: styles.btnDiscreto, hover: styles.btnDiscretoHover, texto: styles.txtDiscreto },
}
import { Button } from "@/components/Button"
import { Input } from "@/components/Input"
import { AppHeader } from '@/components/AppHeader'
import api from '@/utils/api'
import { mostrarAlerta } from '@/utils/alerta'
import { corrigirTexto } from '@/utils/texto'
import { useMunicipio } from '@/contexts/MunicipioContext'
import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'

type ItemCatalogo = { id: number; nome: string }
type TipoUnidade = 'Unidade Básica de Saúde' | 'Hospital'

const TIPOS: TipoUnidade[] = ['Unidade Básica de Saúde', 'Hospital']

const HORARIOS_RAPIDOS = [
    { rotulo: 'Seg a sex, 07h às 16h', valor: 'Segunda a sexta, 07:00 às 16:00' },
    { rotulo: '24 horas', valor: '24 horas (todos os dias)' },
]

function formatarCEP(valor: string) {
    const numeros = valor.replace(/\D/g, '').slice(0, 8)
    return numeros.replace(/(\d{5})(\d)/, '$1-$2')
}

function lerCoordenadas(texto: string): { latitude: number | null; longitude: number | null } | null {
    const limpo = texto.trim()
    if (!limpo) return { latitude: null, longitude: null }

    const numeros = limpo.match(/-?\d+(?:\.\d+)?/g)
    if (!numeros || numeros.length !== 2) return null

    const [latitude, longitude] = numeros.map(Number)
    if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null

    return { latitude, longitude }
}

function Checklist({ titulo, itens, selecionados, onAlternar }: {
    titulo: string
    itens: ItemCatalogo[]
    selecionados: Set<number>
    onAlternar: (id: number) => void
}) {
    return (
        <View style={styles.checklist}>
            <Text style={styles.checklistTitulo}>{titulo}</Text>
            {itens.map((item) => {
                const marcado = selecionados.has(item.id)
                return (
                    <TouchableOpacity
                        key={item.id}
                        style={[styles.checklistItem, marcado && styles.checklistItemMarcado]}
                        onPress={() => onAlternar(item.id)}
                        activeOpacity={0.7}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: marcado }}
                    >
                        <Text style={[styles.checklistTexto, marcado && styles.checklistTextoMarcado]}>
                            {marcado ? '✓' : '○'} {item.nome}
                        </Text>
                    </TouchableOpacity>
                )
            })}
        </View>
    )
}

export default function UnidadeMunicipio() {
    const { cnes: cnesParam } = useLocalSearchParams<{ cnes?: string }>()
    const editando = !!cnesParam
    const { token, carregando: carregandoSessao, logoutMunicipio } = useMunicipio()

    const [tipo, setTipo] = useState<TipoUnidade>('Unidade Básica de Saúde')
    const [cnes, setCnes] = useState('')
    const [nome, setNome] = useState('')
    const [horario, setHorario] = useState('')
    const [telefone, setTelefone] = useState('')
    const [cep, setCep] = useState('')
    const [rua, setRua] = useState('')
    const [numero, setNumero] = useState('')
    const [bairro, setBairro] = useState('')
    const [complemento, setComplemento] = useState('')
    const [coordenadas, setCoordenadas] = useState('')
    const [servicosSel, setServicosSel] = useState<Set<number>>(new Set())
    const [equipamentosSel, setEquipamentosSel] = useState<Set<number>>(new Set())
    const [catalogo, setCatalogo] = useState<{ servicos: ItemCatalogo[]; equipamentos: ItemCatalogo[] }>({
        servicos: [],
        equipamentos: [],
    })

    const [carregando, setCarregando] = useState(true)
    const [erroCarga, setErroCarga] = useState<string | null>(null)
    const [buscandoCep, setBuscandoCep] = useState(false)
    const [salvando, setSalvando] = useState(false)
    const [tentouEnviar, setTentouEnviar] = useState(false)

    async function sessaoExpirada() {
        await logoutMunicipio()
        router.replace('/municipio/login')
    }

    useEffect(() => {
        if (carregandoSessao) return
        if (!token) {
            router.replace('/municipio/login')
            return
        }

        let ativo = true

        async function carregar() {
            try {
                const respostaCatalogo = await api.get<{ servicos: ItemCatalogo[]; equipamentos: ItemCatalogo[] }>(
                    '/api/municipio/catalogo'
                )
                if (!ativo) return

                setCatalogo({
                    servicos: respostaCatalogo.data.servicos.map((i) => ({ ...i, nome: corrigirTexto(i.nome) })),
                    equipamentos: respostaCatalogo.data.equipamentos.map((i) => ({ ...i, nome: corrigirTexto(i.nome) })),
                })

                if (cnesParam) {
                    const resposta = await api.get(`/api/municipio/unidades/${cnesParam}`)
                    if (!ativo) return
                    const u = resposta.data

                    setCnes(u.cnes)
                    setTipo(u.tipo === 'Hospital' ? 'Hospital' : 'Unidade Básica de Saúde')
                    setNome(corrigirTexto(u.nome))
                    setHorario(corrigirTexto(u.horarioDeAtendimento))
                    setTelefone(u.telefone || '')
                    setCep(formatarCEP(u.endereco.cep))
                    setRua(corrigirTexto(u.endereco.rua))
                    setNumero(u.endereco.numero)
                    setBairro(corrigirTexto(u.endereco.bairro))
                    setComplemento(corrigirTexto(u.endereco.complemento))
                    setCoordenadas(u.latitude != null && u.longitude != null ? `${u.latitude}, ${u.longitude}` : '')
                    setServicosSel(new Set<number>(u.servicos))
                    setEquipamentosSel(new Set<number>(u.equipamentos))
                }
            } catch (error: any) {
                const status = error.response?.status
                if (status === 401 || status === 403) {
                    await sessaoExpirada()
                    return
                }
                if (ativo) setErroCarga('Não foi possível carregar os dados. Tente novamente.')
            } finally {
                if (ativo) setCarregando(false)
            }
        }

        carregar()
        return () => { ativo = false }
    }, [carregandoSessao, token, cnesParam])

    async function buscarCep(valor: string) {
        const cepFormatado = formatarCEP(valor)
        setCep(cepFormatado)
        const cepLimpo = cepFormatado.replace(/\D/g, '')

        if (cepLimpo.length !== 8) return

        setBuscandoCep(true)
        try {
            const response = await api.get(`/api/endereco/${cepLimpo}`)
            if (response.data.rua) setRua(response.data.rua)
            if (response.data.bairro) setBairro(response.data.bairro)
        } catch {
            mostrarAlerta('Erro', 'CEP não encontrado. Preencha rua e bairro manualmente.')
        } finally {
            setBuscandoCep(false)
        }
    }

    function alternar(conjunto: Set<number>, id: number, atualizar: (novo: Set<number>) => void) {
        const novo = new Set(conjunto)
        if (novo.has(id)) {
            novo.delete(id)
        } else {
            novo.add(id)
        }
        atualizar(novo)
    }

    const coordenadasLidas = lerCoordenadas(coordenadas)

    const erros = {
        cnes: !editando && cnes.replace(/\D/g, '').length !== 7,
        nome: !nome.trim(),
        cep: cep.replace(/\D/g, '').length !== 8,
        rua: !rua.trim(),
        numero: !numero.trim(),
        bairro: !bairro.trim(),
        coordenadas: coordenadasLidas === null,
    }

    const temErro = Object.values(erros).some(Boolean)
    const mostrarErros = tentouEnviar

    const getEstiloInput = (campoComErro: boolean) => [
        styles.input,
        mostrarErros && campoComErro && styles.inputComErro,
    ]

    async function salvar() {
        setTentouEnviar(true)

        if (temErro || !coordenadasLidas) {
            return
        }

        const corpo = {
            cnes: cnes.replace(/\D/g, ''),
            tipo,
            nome: nome.trim(),
            horarioDeAtendimento: horario.trim(),
            telefone: telefone.trim(),
            latitude: coordenadasLidas.latitude,
            longitude: coordenadasLidas.longitude,
            endereco: {
                rua: rua.trim(),
                numero: numero.trim(),
                bairro: bairro.trim(),
                cep: cep.replace(/\D/g, ''),
                complemento: complemento.trim(),
            },
            servicos: Array.from(servicosSel),
            equipamentos: Array.from(equipamentosSel),
        }

        setSalvando(true)
        try {
            if (editando) {
                await api.put(`/api/municipio/unidades/${cnesParam}`, corpo)
            } else {
                await api.post('/api/municipio/unidades', corpo)
            }
            mostrarAlerta('Sucesso', editando ? 'Unidade atualizada com sucesso!' : 'Unidade cadastrada com sucesso!')
            router.replace('/municipio')
        } catch (error: any) {
            const status = error.response?.status
            if (status === 401 || status === 403) {
                await sessaoExpirada()
                return
            }
            mostrarAlerta('Erro', error.response?.data?.error || 'Não foi possível salvar a unidade. Tente novamente.')
        } finally {
            setSalvando(false)
        }
    }

    if (carregandoSessao || carregando) {
        return (
            <View style={styles.centro}>
                <ActivityIndicator size="large" color="#2F80ED" />
            </View>
        )
    }

    if (erroCarga) {
        return (
            <View style={styles.centro}>
                <Text style={styles.textoErro}>{erroCarga}</Text>
            </View>
        )
    }

    return (
        <View style={styles.background}>
            <AppHeader voltar />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                <View style={styles.card}>
                    <Text style={styles.title}>{editando ? 'Editar unidade' : 'Nova unidade'}</Text>

                    {mostrarErros && temErro && (
                        <Text style={styles.resumoErro}>
                            Verifique os campos destacados em vermelho abaixo.
                        </Text>
                    )}

                    <View style={styles.tipos}>
                        {TIPOS.map((opcao) => (
                            <TouchableOpacity
                                key={opcao}
                                style={[styles.tipoOpcao, tipo === opcao && styles.tipoOpcaoSelecionada]}
                                onPress={() => setTipo(opcao)}
                                activeOpacity={0.7}
                            >
                                <Text style={[styles.tipoTexto, tipo === opcao && styles.tipoTextoSelecionado]}>
                                    {opcao}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {!editando && (
                        <Input
                            placeholder="CNES (7 dígitos)"
                            placeholderTextColor="#7D7D7D"
                            keyboardType="numeric"
                            value={cnes}
                            onChangeText={(valor) => setCnes(valor.replace(/\D/g, '').slice(0, 7))}
                            maxLength={7}
                            style={getEstiloInput(erros.cnes)}
                        />
                    )}

                    <Input
                        placeholder="Nome da unidade"
                        placeholderTextColor="#7D7D7D"
                        value={nome}
                        onChangeText={setNome}
                        maxLength={100}
                        style={getEstiloInput(erros.nome)}
                    />

                    <Input
                        placeholder="Horário de atendimento"
                        placeholderTextColor="#7D7D7D"
                        value={horario}
                        onChangeText={setHorario}
                        maxLength={100}
                        style={styles.input}
                    />
                    <View style={styles.horariosRapidos}>
                        {HORARIOS_RAPIDOS.map((opcao) => (
                            <TouchableOpacity
                                key={opcao.rotulo}
                                style={styles.chip}
                                onPress={() => setHorario(opcao.valor)}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.chipTexto}>{opcao.rotulo}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                    <Text style={styles.dica}>
                        Use o formato "Segunda a sexta, 07:00 às 16:00" ou "24 horas" para o app mostrar Aberto/Fechado.
                    </Text>

                    <Input
                        placeholder="Telefone"
                        placeholderTextColor="#7D7D7D"
                        keyboardType="phone-pad"
                        value={telefone}
                        onChangeText={setTelefone}
                        maxLength={15}
                        style={styles.input}
                    />

                    <View style={styles.cepWrapper}>
                        <Input
                            placeholder="CEP"
                            placeholderTextColor="#7D7D7D"
                            keyboardType="numeric"
                            value={cep}
                            onChangeText={buscarCep}
                            maxLength={9}
                            style={getEstiloInput(erros.cep)}
                        />
                        {buscandoCep && <ActivityIndicator style={styles.cepLoader} color="#2A73A0" />}
                    </View>

                    <Input
                        placeholder="Rua"
                        placeholderTextColor="#7D7D7D"
                        value={rua}
                        onChangeText={setRua}
                        maxLength={100}
                        style={getEstiloInput(erros.rua)}
                    />

                    <Input
                        placeholder="Número (ou S/N)"
                        placeholderTextColor="#7D7D7D"
                        value={numero}
                        onChangeText={setNumero}
                        maxLength={10}
                        style={getEstiloInput(erros.numero)}
                    />

                    <Input
                        placeholder="Bairro"
                        placeholderTextColor="#7D7D7D"
                        value={bairro}
                        onChangeText={setBairro}
                        maxLength={60}
                        style={getEstiloInput(erros.bairro)}
                    />

                    <Input
                        placeholder="Complemento (opcional)"
                        placeholderTextColor="#7D7D7D"
                        value={complemento}
                        onChangeText={setComplemento}
                        maxLength={100}
                        style={styles.input}
                    />

                    <Input
                        placeholder="Coordenadas (opcional)"
                        placeholderTextColor="#7D7D7D"
                        keyboardType="numbers-and-punctuation"
                        autoCapitalize="none"
                        value={coordenadas}
                        onChangeText={setCoordenadas}
                        style={getEstiloInput(erros.coordenadas)}
                    />
                    <Text style={styles.dica}>
                        Cole as coordenadas copiadas do Google Maps (botão direito no ponto), no formato
                        -21.5322, -42.6417 (com ponto). Sem elas, a unidade aparece sem mapa.
                    </Text>
                    {mostrarErros && erros.coordenadas && (
                        <Text style={styles.mensagemCampo}>Coordenadas inválidas. Use o formato -21.5322, -42.6417</Text>
                    )}

                    <Checklist
                        titulo="Serviços"
                        itens={catalogo.servicos}
                        selecionados={servicosSel}
                        onAlternar={(id) => alternar(servicosSel, id, setServicosSel)}
                    />

                    <Checklist
                        titulo="Equipamentos"
                        itens={catalogo.equipamentos}
                        selecionados={equipamentosSel}
                        onAlternar={(id) => alternar(equipamentosSel, id, setEquipamentosSel)}
                    />
                </View>

                <Button
                    label={editando ? 'Salvar alterações' : 'Cadastrar unidade'}
                    onPress={salvar}
                    disabled={salvando}
                    style={styles.button}
                />

            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    centro: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    textoErro: { fontSize: 16, color: '#E74C3C', paddingHorizontal: 24, textAlign: 'center' },
    scrollContent: {
        flexGrow: 1,
        alignItems: 'center',
        paddingVertical: 24,
        paddingHorizontal: 20,
    },
    card: {
        width: '100%',
        maxWidth: 340,
        backgroundColor: '#2E73A0',
        borderRadius: 24,
        paddingVertical: 24,
        paddingHorizontal: 20,
    },
    title: {
        fontSize: 22,
        fontWeight: '500',
        color: '#FFFFFF',
        textAlign: 'center',
        marginBottom: 20,
    },
    resumoErro: {
        color: '#FFD9D9',
        fontSize: 12,
        textAlign: 'center',
        marginTop: -10,
        marginBottom: 14,
        paddingHorizontal: 8,
    },
    tipos: { flexDirection: 'row', gap: 8, marginBottom: 14 },
    tipoOpcao: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#FFFFFF',
        borderRadius: 16,
        paddingVertical: 8,
        paddingHorizontal: 6,
        alignItems: 'center',
    },
    tipoOpcaoSelecionada: { backgroundColor: '#FFFFFF' },
    tipoTexto: { color: '#FFFFFF', fontSize: 12, fontWeight: '600', textAlign: 'center' },
    tipoTextoSelecionado: { color: '#2E73A0' },
    input: {
        width: '100%',
        backgroundColor: '#FFFFFF',
        borderRadius: 25,
        height: 42,
        paddingHorizontal: 20,
        marginBottom: 14,
        fontSize: 14,
        color: '#333333',
        textAlign: 'center',
        borderWidth: 0,
    },
    inputComErro: {
        borderWidth: 2,
        borderColor: '#E74C3C',
        marginBottom: 4,
    },
    mensagemCampo: {
        color: '#FFD9D9',
        fontSize: 11,
        marginBottom: 10,
        paddingHorizontal: 8,
    },
    dica: {
        color: '#E0F2FE',
        fontSize: 11,
        lineHeight: 16,
        marginTop: -6,
        marginBottom: 14,
        paddingHorizontal: 8,
    },
    horariosRapidos: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: -6,
        marginBottom: 8,
    },
    chip: {
        backgroundColor: 'rgba(255, 255, 255, 0.18)',
        borderRadius: 14,
        paddingVertical: 5,
        paddingHorizontal: 10,
    },
    chipTexto: { color: '#FFFFFF', fontSize: 12 },
    cepWrapper: {
        width: '100%',
        position: 'relative',
        justifyContent: 'center',
    },
    cepLoader: {
        position: 'absolute',
        right: 18,
        top: 10,
    },
    checklist: { marginTop: 6, marginBottom: 6 },
    checklistTitulo: { color: '#FFFFFF', fontSize: 15, fontWeight: '600', marginBottom: 8 },
    checklistItem: {
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
        borderRadius: 12,
        paddingVertical: 8,
        paddingHorizontal: 12,
        marginBottom: 6,
    },
    checklistItemMarcado: { backgroundColor: 'rgba(124, 255, 178, 0.25)' },
    checklistTexto: { color: '#E0F2FE', fontSize: 13 },
    checklistTextoMarcado: { color: '#7CFFB2', fontWeight: '600' },
    button: {
        width: '100%',
        maxWidth: 220,
        marginTop: 24,
        backgroundColor: '#389BD6',
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
    },
})
import api from '@/utils/api'
import { mostrarAlerta } from '@/utils/alerta'
import { corrigirTexto } from '@/utils/texto'
import { useMunicipio } from '@/contexts/MunicipioContext'
import { router, useLocalSearchParams } from 'expo-router'
import { ReactNode, useEffect, useState } from 'react'
import {
    ActivityIndicator,
    Image,
    Linking,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    useWindowDimensions,
    View,
} from 'react-native'

type ItemCatalogo = { id: number; nome: string }
type TipoUnidade = 'Unidade Básica de Saúde' | 'Hospital'
type Variante = 'primario' | 'contorno' | 'discreto'
type Tamanho = 'normal' | 'cheio' | 'pequeno'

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

function Botao({ rotulo, onPress, variante = 'contorno', desabilitado = false }: {
    rotulo: string
    onPress: () => void
    variante?: Variante
    desabilitado?: boolean
}) {
    const estilo = estilosBotao[variante]
    return (
        <Pressable
            onPress={onPress}
            disabled={desabilitado}
            accessibilityRole="button"
            style={(estado: any) => [
                styles.botao,
                estilo.base,
                estado.hovered && !desabilitado && estilo.hover,
                estado.pressed && styles.botaoPressionado,
                desabilitado && styles.botaoDesabilitado,
            ]}
        >
            <Text style={[styles.botaoTexto, estilo.texto]}>{rotulo}</Text>
        </Pressable>
    )
}

function Secao({ titulo, descricao, children }: { titulo: string; descricao?: string; children: ReactNode }) {
    return (
        <View style={styles.secao}>
            <Text style={styles.secaoTitulo}>{titulo}</Text>
            {descricao ? <Text style={styles.secaoDescricao}>{descricao}</Text> : null}
            <View style={styles.secaoCorpo}>{children}</View>
        </View>
    )
}

function Campo({ rotulo, tamanho = 'normal', erro = false, mensagem, dica, children }: {
    rotulo: string
    tamanho?: Tamanho
    erro?: boolean
    mensagem?: string
    dica?: string
    children: ReactNode
}) {
    return (
        <View style={[
            styles.campo,
            tamanho === 'cheio' && styles.campoCheio,
            tamanho === 'pequeno' && styles.campoPequeno,
        ]}>
            <Text style={styles.rotulo}>{rotulo}</Text>
            {children}
            {erro && mensagem ? <Text style={styles.mensagemErro}>{mensagem}</Text> : null}
            {!erro && dica ? <Text style={styles.dica}>{dica}</Text> : null}
        </View>
    )
}

function Checklist({ itens, selecionados, colunas, onAlternar, onTodos, onLimpar }: {
    itens: ItemCatalogo[]
    selecionados: Set<number>
    colunas: number
    onAlternar: (id: number) => void
    onTodos: () => void
    onLimpar: () => void
}) {
    return (
        <View style={styles.checklistRaiz}>
            <View style={styles.checklistBarra}>
                <Text style={styles.checklistContador}>
                    {selecionados.size} de {itens.length} selecionados
                </Text>
                <View style={styles.checklistAcoes}>
                    <Pressable onPress={onTodos} accessibilityRole="button">
                        <Text style={styles.link}>Marcar todos</Text>
                    </Pressable>
                    <Pressable onPress={onLimpar} accessibilityRole="button">
                        <Text style={styles.link}>Limpar</Text>
                    </Pressable>
                </View>
            </View>
            <View style={styles.checklistGrade}>
                {itens.map((item) => {
                    const marcado = selecionados.has(item.id)
                    return (
                        <Pressable
                            key={item.id}
                            onPress={() => onAlternar(item.id)}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: marcado }}
                            style={(estado: any) => [
                                styles.opcao,
                                { width: colunas === 2 ? '48.8%' : '100%' },
                                marcado && styles.opcaoMarcada,
                                !marcado && estado.hovered && styles.opcaoHover,
                            ]}
                        >
                            <View style={[styles.caixa, marcado && styles.caixaMarcada]}>
                                {marcado ? <Text style={styles.caixaCheck}>✓</Text> : null}
                            </View>
                            <Text style={[styles.opcaoTexto, marcado && styles.opcaoTextoMarcada]}>{item.nome}</Text>
                        </Pressable>
                    )
                })}
            </View>
        </View>
    )
}

export default function UnidadeMunicipio() {
    const { cnes: cnesParam } = useLocalSearchParams<{ cnes?: string }>()
    const editando = !!cnesParam
    const { municipio, token, carregando: carregandoSessao, logoutMunicipio } = useMunicipio()
    const { width } = useWindowDimensions()
    const larga = width >= 900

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
                    servicos: respostaCatalogo.data.servicos.map((i: ItemCatalogo) => ({ ...i, nome: corrigirTexto(i.nome) })),
                    equipamentos: respostaCatalogo.data.equipamentos.map((i: ItemCatalogo) => ({ ...i, nome: corrigirTexto(i.nome) })),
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

    function abrirNoGoogleMaps() {
        const cidade = municipio ? `${municipio.nome} ${municipio.uf}` : ''
        const partes = [rua.trim(), numero.trim().toUpperCase() === 'S/N' ? '' : numero.trim(), bairro.trim(), cidade]
        const consulta = partes.filter(Boolean).join(', ')
        Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}`)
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

    const estiloInput = (campoComErro: boolean) => [
        styles.input,
        mostrarErros && campoComErro && styles.inputErro,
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

    const voltarAoPainel = () => router.replace('/municipio')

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
                <Botao rotulo="Voltar ao painel" variante="contorno" onPress={voltarAoPainel} />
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
                        <Botao rotulo="← Voltar ao painel" variante="discreto" onPress={voltarAoPainel} />
                    </View>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scroll}>
                <View style={styles.conteudo}>

                    <View style={styles.cabecalho}>
                        <Text style={styles.titulo}>{editando ? 'Editar unidade' : 'Nova unidade'}</Text>
                        <Text style={styles.subtitulo}>
                            {editando
                                ? 'Altere os dados, os serviços ou os equipamentos e salve no final da página.'
                                : 'Preencha os dados da unidade de saúde e salve no final da página.'}
                        </Text>
                    </View>

                    {mostrarErros && temErro && (
                        <View style={styles.caixaErro}>
                            <Text style={styles.caixaErroTexto}>
                                Verifique os campos destacados em vermelho antes de salvar.
                            </Text>
                        </View>
                    )}

                    <Secao titulo="Identificação" descricao="Como a unidade aparece para os pacientes.">
                        <Campo rotulo="Tipo de unidade" tamanho="cheio">
                            <View style={styles.tipos}>
                                {TIPOS.map((opcao) => {
                                    const ativo = tipo === opcao
                                    return (
                                        <Pressable
                                            key={opcao}
                                            onPress={() => setTipo(opcao)}
                                            accessibilityRole="button"
                                            style={(estado: any) => [
                                                styles.tipoOpcao,
                                                ativo && styles.tipoOpcaoAtiva,
                                                !ativo && estado.hovered && styles.tipoOpcaoHover,
                                            ]}
                                        >
                                            <Text style={[styles.tipoTexto, ativo && styles.tipoTextoAtivo]}>{opcao}</Text>
                                        </Pressable>
                                    )
                                })}
                            </View>
                        </Campo>

                        {editando ? (
                            <Campo rotulo="CNES" dica="O CNES identifica a unidade e não pode ser alterado.">
                                <TextInput style={[styles.input, styles.inputDesabilitado]} value={cnes} editable={false} />
                            </Campo>
                        ) : (
                            <Campo rotulo="CNES (7 dígitos)" erro={mostrarErros && erros.cnes} mensagem="Informe os 7 dígitos do CNES">
                                <TextInput
                                    style={estiloInput(erros.cnes)}
                                    placeholder="Ex.: 2122537"
                                    placeholderTextColor="#8A97A6"
                                    keyboardType="numeric"
                                    value={cnes}
                                    onChangeText={(valor) => setCnes(valor.replace(/\D/g, '').slice(0, 7))}
                                    maxLength={7}
                                />
                            </Campo>
                        )}

                        <Campo rotulo="Nome da unidade" erro={mostrarErros && erros.nome} mensagem="Informe o nome da unidade">
                            <TextInput
                                style={estiloInput(erros.nome)}
                                placeholder="Ex.: PSF I Quinta Residência"
                                placeholderTextColor="#8A97A6"
                                value={nome}
                                onChangeText={setNome}
                                maxLength={100}
                            />
                        </Campo>
                    </Secao>

                    <Secao titulo="Atendimento" descricao="Horário e telefone de contato.">
                        <Campo
                            rotulo="Horário de atendimento"
                            dica={'Use "Segunda a sexta, 07:00 às 16:00" ou "24 horas" para o app mostrar Aberto/Fechado.'}
                        >
                            <TextInput
                                style={styles.input}
                                placeholder="Ex.: Segunda a sexta, 07:00 às 16:00"
                                placeholderTextColor="#8A97A6"
                                value={horario}
                                onChangeText={setHorario}
                                maxLength={100}
                            />
                            <View style={styles.chipsHorario}>
                                {HORARIOS_RAPIDOS.map((opcao) => (
                                    <Pressable
                                        key={opcao.rotulo}
                                        onPress={() => setHorario(opcao.valor)}
                                        accessibilityRole="button"
                                        style={(estado: any) => [styles.chip, estado.hovered && styles.chipHover]}
                                    >
                                        <Text style={styles.chipTexto}>{opcao.rotulo}</Text>
                                    </Pressable>
                                ))}
                            </View>
                        </Campo>

                        <Campo rotulo="Telefone">
                            <TextInput
                                style={styles.input}
                                placeholder="Ex.: (32) 3441-0000"
                                placeholderTextColor="#8A97A6"
                                keyboardType="phone-pad"
                                value={telefone}
                                onChangeText={setTelefone}
                                maxLength={15}
                            />
                        </Campo>
                    </Secao>

                    <Secao titulo="Endereço" descricao="Digite o CEP para preencher rua e bairro automaticamente.">
                        <Campo rotulo="CEP" erro={mostrarErros && erros.cep} mensagem="Informe um CEP válido">
                            <View style={styles.cepWrapper}>
                                <TextInput
                                    style={estiloInput(erros.cep)}
                                    placeholder="00000-000"
                                    placeholderTextColor="#8A97A6"
                                    keyboardType="numeric"
                                    value={cep}
                                    onChangeText={buscarCep}
                                    maxLength={9}
                                />
                                {buscandoCep && <ActivityIndicator style={styles.cepLoader} color="#2A73A0" />}
                            </View>
                        </Campo>

                        <Campo rotulo="Número" tamanho="pequeno" erro={mostrarErros && erros.numero} mensagem="Informe o número">
                            <TextInput
                                style={estiloInput(erros.numero)}
                                placeholder="Ex.: 144 ou S/N"
                                placeholderTextColor="#8A97A6"
                                value={numero}
                                onChangeText={setNumero}
                                maxLength={10}
                            />
                        </Campo>

                        <Campo rotulo="Rua" tamanho="cheio" erro={mostrarErros && erros.rua} mensagem="Informe a rua">
                            <TextInput
                                style={estiloInput(erros.rua)}
                                value={rua}
                                onChangeText={setRua}
                                maxLength={100}
                            />
                        </Campo>

                        <Campo rotulo="Bairro" erro={mostrarErros && erros.bairro} mensagem="Informe o bairro">
                            <TextInput
                                style={estiloInput(erros.bairro)}
                                value={bairro}
                                onChangeText={setBairro}
                                maxLength={60}
                            />
                        </Campo>

                        <Campo rotulo="Complemento (opcional)">
                            <TextInput
                                style={styles.input}
                                value={complemento}
                                onChangeText={setComplemento}
                                maxLength={100}
                            />
                        </Campo>
                    </Secao>

                    <Secao
                        titulo="Localização no mapa"
                        descricao="Opcional. Sem coordenadas, a unidade aparece na lista, mas sem mapa."
                    >
                        <Campo
                            rotulo="Coordenadas"
                            tamanho="cheio"
                            erro={mostrarErros && erros.coordenadas}
                            mensagem="Coordenadas inválidas. Use o formato -21.5322, -42.6417"
                            dica="No Google Maps, clique com o botão direito no local da unidade, clique nos números que aparecem no topo do menu para copiá-los e cole aqui (com ponto, não vírgula, nas casas decimais)."
                        >
                            <TextInput
                                style={estiloInput(erros.coordenadas)}
                                placeholder="-21.5322, -42.6417"
                                placeholderTextColor="#8A97A6"
                                autoCapitalize="none"
                                value={coordenadas}
                                onChangeText={setCoordenadas}
                            />
                            <View style={styles.acaoMapa}>
                                <Botao
                                    rotulo="Procurar este endereço no Google Maps"
                                    variante="contorno"
                                    desabilitado={!rua.trim()}
                                    onPress={abrirNoGoogleMaps}
                                />
                            </View>
                        </Campo>
                    </Secao>

                    <Secao titulo="Serviços" descricao="Marque os serviços oferecidos pela unidade.">
                        <Checklist
                            itens={catalogo.servicos}
                            selecionados={servicosSel}
                            colunas={larga ? 2 : 1}
                            onAlternar={(id) => alternar(servicosSel, id, setServicosSel)}
                            onTodos={() => setServicosSel(new Set(catalogo.servicos.map((item) => item.id)))}
                            onLimpar={() => setServicosSel(new Set())}
                        />
                    </Secao>

                    <Secao titulo="Equipamentos" descricao="Marque os equipamentos e salas disponíveis na unidade.">
                        <Checklist
                            itens={catalogo.equipamentos}
                            selecionados={equipamentosSel}
                            colunas={larga ? 2 : 1}
                            onAlternar={(id) => alternar(equipamentosSel, id, setEquipamentosSel)}
                            onTodos={() => setEquipamentosSel(new Set(catalogo.equipamentos.map((item) => item.id)))}
                            onLimpar={() => setEquipamentosSel(new Set())}
                        />
                    </Secao>

                    <View style={styles.acoesFinais}>
                        <Botao rotulo="Cancelar" variante="discreto" onPress={voltarAoPainel} />
                        <Botao
                            rotulo={salvando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Cadastrar unidade'}
                            variante="primario"
                            desabilitado={salvando}
                            onPress={salvar}
                        />
                    </View>

                </View>
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    pagina: { flex: 1, backgroundColor: '#F3F6FA' },
    centro: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F3F6FA', gap: 16 },
    textoErro: { fontSize: 16, color: '#B03A2E', paddingHorizontal: 24, textAlign: 'center' },

    topo: {
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E1E8F0',
        paddingHorizontal: 24,
    },
    topoInterno: {
        width: '100%',
        maxWidth: 920,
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
    conteudo: { width: '100%', maxWidth: 920, alignSelf: 'center', gap: 20 },

    cabecalho: { gap: 4 },
    titulo: { fontSize: 26, fontWeight: '700', color: '#17365D' },
    subtitulo: { fontSize: 15, color: '#5B6B7F' },

    caixaErro: {
        backgroundColor: '#FDECEA',
        borderWidth: 1,
        borderColor: '#F5C6C0',
        borderRadius: 12,
        padding: 14,
    },
    caixaErroTexto: { color: '#B03A2E', fontSize: 14, fontWeight: '600' },

    secao: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E1E8F0',
        padding: 24,
        boxShadow: '0 1px 3px rgba(23, 54, 93, 0.06)',
    },
    secaoTitulo: { fontSize: 17, fontWeight: '700', color: '#17365D' },
    secaoDescricao: { fontSize: 13, color: '#6B7A8C', marginTop: 2 },
    secaoCorpo: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 18 },

    campo: { flexGrow: 1, flexBasis: 260, minWidth: 0 },
    campoCheio: { flexBasis: '100%' },
    campoPequeno: { flexGrow: 0, flexBasis: 170 },
    rotulo: { fontSize: 13, fontWeight: '600', color: '#33475B', marginBottom: 6 },
    input: {
        height: 44,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D5DEE8',
        borderRadius: 10,
        paddingHorizontal: 14,
        fontSize: 14,
        color: '#333333',
    },
    inputErro: { borderColor: '#E74C3C', borderWidth: 2, backgroundColor: '#FFF8F7' },
    inputDesabilitado: { backgroundColor: '#F1F4F8', color: '#6B7A8C' },
    mensagemErro: { fontSize: 12, fontWeight: '600', color: '#C0392B', marginTop: 5 },
    dica: { fontSize: 12, lineHeight: 17, color: '#6B7A8C', marginTop: 6 },

    tipos: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    tipoOpcao: {
        flexGrow: 1,
        flexBasis: 200,
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#D5DEE8',
        backgroundColor: '#FFFFFF',
    },
    tipoOpcaoHover: { backgroundColor: '#EEF3F8' },
    tipoOpcaoAtiva: { backgroundColor: '#2E73A0', borderColor: '#2E73A0' },
    tipoTexto: { fontSize: 14, fontWeight: '600', color: '#17365D' },
    tipoTextoAtivo: { color: '#FFFFFF' },

    chipsHorario: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
    chip: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 16,
        backgroundColor: '#EEF3F8',
        borderWidth: 1,
        borderColor: '#D5DEE8',
    },
    chipHover: { backgroundColor: '#E1EAF3' },
    chipTexto: { fontSize: 12, fontWeight: '600', color: '#17365D' },

    cepWrapper: { position: 'relative', justifyContent: 'center' },
    cepLoader: { position: 'absolute', right: 14 },

    acaoMapa: { marginTop: 12 },

    checklistRaiz: { width: '100%' },
    checklistBarra: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        marginBottom: 12,
    },
    checklistContador: { fontSize: 13, fontWeight: '600', color: '#5B6B7F' },
    checklistAcoes: { flexDirection: 'row', gap: 16 },
    link: { fontSize: 13, fontWeight: '600', color: '#2F80ED' },
    checklistGrade: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    opcao: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E1E8F0',
        backgroundColor: '#FFFFFF',
    },
    opcaoHover: { backgroundColor: '#F7FAFD', borderColor: '#C9D5E2' },
    opcaoMarcada: { backgroundColor: '#EAF4FC', borderColor: '#389BD6' },
    caixa: {
        width: 20,
        height: 20,
        borderRadius: 5,
        borderWidth: 2,
        borderColor: '#B7C4D3',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFFFFF',
    },
    caixaMarcada: { backgroundColor: '#2F80ED', borderColor: '#2F80ED' },
    caixaCheck: { color: '#FFFFFF', fontSize: 12, fontWeight: '700', lineHeight: 14 },
    opcaoTexto: { flexShrink: 1, fontSize: 14, color: '#33475B' },
    opcaoTextoMarcada: { color: '#17365D', fontWeight: '600' },

    acoesFinais: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, paddingBottom: 12 },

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
    botaoDesabilitado: { opacity: 0.55 },
    botaoTexto: { fontSize: 14, fontWeight: '600' },

    btnPrimario: { backgroundColor: '#389BD6', borderColor: '#389BD6' },
    btnPrimarioHover: { backgroundColor: '#2E87BE', borderColor: '#2E87BE' },
    txtPrimario: { color: '#FFFFFF' },

    btnContorno: { backgroundColor: '#FFFFFF', borderColor: '#2F80ED' },
    btnContornoHover: { backgroundColor: '#EAF2FE' },
    txtContorno: { color: '#2F80ED' },

    btnDiscreto: { backgroundColor: 'transparent', borderColor: '#C9D5E2' },
    btnDiscretoHover: { backgroundColor: '#EEF3F8' },
    txtDiscreto: { color: '#17365D' },
})

const estilosBotao = {
    primario: { base: styles.btnPrimario, hover: styles.btnPrimarioHover, texto: styles.txtPrimario },
    contorno: { base: styles.btnContorno, hover: styles.btnContornoHover, texto: styles.txtContorno },
    discreto: { base: styles.btnDiscreto, hover: styles.btnDiscretoHover, texto: styles.txtDiscreto },
}
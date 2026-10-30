import { useEffect, useState } from 'react'
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Platform,
    Alert,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import api from '@/utils/api'
import { useAuth } from '@/contexts/AuthContext'
import { Input } from '@/components/Input'
import { Button } from '@/components/Button'
import { AppHeader } from '@/components/AppHeader'
import { NavigationBar } from '@/components/NavigationBar'

const mostrarAlerta = (titulo: string, mensagem: string) => {
    if (Platform.OS === 'web') {
        window.alert(`${titulo}\n\n${mensagem}`)
    } else {
        Alert.alert(titulo, mensagem)
    }
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const validarSenha = (valor: string) => {
    const temMaiuscula = /[A-Z]/.test(valor)
    const temCaractereEspecial = /[!@#$%^&*(),.?":{}|<>_\-+=/\\[\]~`;']/.test(valor)
    const tamanhoValido = valor.length >= 8

    if (!tamanhoValido) return 'A senha deve ter no mínimo 8 caracteres'
    if (!temMaiuscula) return 'A senha deve conter ao menos uma letra maiúscula'
    if (!temCaractereEspecial) return 'A senha deve conter ao menos um caractere especial'
    return null
}

type Perfil = {
    carteiraDoSus: string
    cpf: string
    nome: string
    email: string | null
    endereco: {
        rua: string
        numero: string
        bairro: string
        cep: string
        municipio: string
        complemento: string | null
    }
}

export default function Perfil() {
    const { resultadoCor } = useLocalSearchParams<{ resultadoCor?: string }>()
    const { logout } = useAuth()

    const [dados, setDados] = useState<Perfil | null>(null)
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState<string | null>(null)

    const [editando, setEditando] = useState(false)
    const [salvando, setSalvando] = useState(false)

    const [nome, setNome] = useState('')
    const [email, setEmail] = useState('')
    const [cep, setCep] = useState('')
    const [rua, setRua] = useState('')
    const [numero, setNumero] = useState('')
    const [bairro, setBairro] = useState('')
    const [municipio, setMunicipio] = useState('')
    const [buscandoCep, setBuscandoCep] = useState(false)

    const [novaSenha, setNovaSenha] = useState('')
    const [confirmarNovaSenha, setConfirmarNovaSenha] = useState('')
    const [senhaAtual, setSenhaAtual] = useState('')

    useEffect(() => {
        buscarPerfil()
    }, [])

    async function buscarPerfil() {
        try {
            const response = await api.get('/api/usuario/perfil')
            setDados(response.data)
            setNome(response.data.nome)
            setEmail(response.data.email || '')
            setCep(response.data.endereco.cep)
            setRua(response.data.endereco.rua)
            setNumero(response.data.endereco.numero)
            setBairro(response.data.endereco.bairro)
            setMunicipio(response.data.endereco.municipio)
        } catch (error) {
            setErro('Não foi possível carregar seu perfil')
        } finally {
            setCarregando(false)
        }
    }

    const buscarCep = async (valor: string) => {
        setCep(valor)
        const cepLimpo = valor.replace(/\D/g, '')

        if (cepLimpo.length !== 8) return

        setBuscandoCep(true)
        try {
            const response = await api.get(`/api/endereco/${cepLimpo}`)
            setRua(response.data.rua)
            setBairro(response.data.bairro)
            setMunicipio(response.data.municipio)
        } catch (error) {
            mostrarAlerta('Erro', 'CEP não encontrado')
            setRua('')
            setBairro('')
            setMunicipio('')
        } finally {
            setBuscandoCep(false)
        }
    }

    function iniciarEdicao() {
        if (!dados) return
        setNome(dados.nome)
        setEmail(dados.email || '')
        setCep(dados.endereco.cep)
        setRua(dados.endereco.rua)
        setNumero(dados.endereco.numero)
        setBairro(dados.endereco.bairro)
        setMunicipio(dados.endereco.municipio)
        setNovaSenha('')
        setConfirmarNovaSenha('')
        setSenhaAtual('')
        setEditando(true)
    }

    function cancelarEdicao() {
        setEditando(false)
        if (dados) {
            setNome(dados.nome)
            setEmail(dados.email || '')
        }
        setNovaSenha('')
        setConfirmarNovaSenha('')
        setSenhaAtual('')
    }

    async function salvarEdicao() {
        if (!nome.trim()) {
            mostrarAlerta('Erro', 'O nome não pode ficar em branco')
            return
        }

        if (!EMAIL_REGEX.test(email.trim())) {
            mostrarAlerta('Erro', 'Informe um e-mail válido')
            return
        }

        if (!rua || !bairro || !municipio || !numero.trim()) {
            mostrarAlerta('Erro', 'Informe um endereço completo, incluindo o número')
            return
        }

        if (novaSenha || confirmarNovaSenha) {
            if (!senhaAtual) {
                mostrarAlerta('Erro', 'Informe sua senha atual para trocar de senha')
                return
            }

            const erroSenha = validarSenha(novaSenha)
            if (erroSenha) {
                mostrarAlerta('Erro', erroSenha)
                return
            }

            if (novaSenha !== confirmarNovaSenha) {
                mostrarAlerta('Erro', 'As senhas não coincidem')
                return
            }
        }

        setSalvando(true)
        try {
            await api.put('/api/usuario/perfil', {
                nome: nome.trim(),
                email: email.trim(),
                cep,
                rua,
                numero: numero.trim(),
                bairro,
                municipio,
                senhaAtual: novaSenha ? senhaAtual : undefined,
                novaSenha: novaSenha || undefined,
                confirmacaoNovaSenha: confirmarNovaSenha || undefined,
            })

            await buscarPerfil()
            setEditando(false)
            setNovaSenha('')
            setConfirmarNovaSenha('')
            setSenhaAtual('')
            mostrarAlerta('Sucesso', 'Perfil atualizado com sucesso!')
        } catch (error: any) {
            mostrarAlerta('Erro', error.response?.data?.error || 'Erro ao atualizar perfil. Tente novamente.')
        } finally {
            setSalvando(false)
        }
    }

    function handleSair() {
        logout()
        router.replace('/')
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
                <Text style={styles.textoErro}>{erro || 'Perfil não encontrado'}</Text>
            </View>
        )
    }

    const enderecoFormatado = `${dados.endereco.rua}, ${dados.endereco.numero}, ${dados.endereco.bairro}, ${dados.endereco.municipio}`

    return (
        <View style={styles.container}>
            <AppHeader voltar />
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <Text style={styles.secaoTitulo}>Meu Perfil</Text>

                <View style={styles.campo}>
                    <Text style={styles.campoLabel}>Nome</Text>
                    {!editando ? (
                        <Text style={styles.campoValor}>{dados.nome}</Text>
                    ) : (
                        <Input
                            placeholder="Digite seu nome"
                            value={nome}
                            onChangeText={setNome}
                            style={styles.input}
                        />
                    )}
                </View>

                <View style={styles.campo}>
                    <Text style={styles.campoLabel}>CPF</Text>
                    <Text style={styles.campoValor}>{dados.cpf}</Text>
                </View>

                <View style={styles.campo}>
                    <Text style={styles.campoLabel}>CNS</Text>
                    <Text style={styles.campoValor}>{dados.carteiraDoSus}</Text>
                </View>

                <View style={styles.campo}>
                    <Text style={styles.campoLabel}>E-mail</Text>
                    {!editando ? (
                        <Text style={styles.campoValor}>{dados.email || 'Não cadastrado'}</Text>
                    ) : (
                        <Input
                            placeholder="Digite seu e-mail"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            value={email}
                            onChangeText={setEmail}
                            style={styles.input}
                        />
                    )}
                </View>

                {!editando ? (
                    <>
                        <View style={styles.campo}>
                            <Text style={styles.campoLabel}>Endereço</Text>
                            <Text style={styles.campoValor}>{enderecoFormatado}</Text>
                        </View>

                        <View style={styles.campo}>
                            <Text style={styles.campoLabel}>Senha</Text>
                            <Text style={styles.campoValor}>••••••••••••</Text>
                        </View>

                        <TouchableOpacity style={styles.editarBadge} onPress={iniciarEdicao}>
                            <Text style={styles.editarBadgeTexto}>Editar</Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        <Text style={styles.campoLabel}>CEP</Text>
                        <View style={styles.cepWrapper}>
                            <Input
                                placeholder="Digite seu CEP"
                                keyboardType="numeric"
                                value={cep}
                                onChangeText={buscarCep}
                                style={styles.input}
                            />
                            {buscandoCep && <ActivityIndicator style={styles.cepLoader} color="#2A73A0" />}
                        </View>

                        {rua !== '' && (
                            <Text style={styles.enderecoPreview}>
                                {rua}, {bairro} - {municipio}
                            </Text>
                        )}

                        <Text style={styles.campoLabel}>Número da residência</Text>
                        <Input
                            placeholder="Número ou S/N"
                            value={numero}
                            onChangeText={setNumero}
                            style={styles.input}
                        />

                        <Text style={[styles.campoLabel, { marginTop: 12 }]}>Nova senha (opcional)</Text>
                        <Input
                            placeholder="Deixe em branco para manter a atual"
                            secureTextEntry
                            value={novaSenha}
                            onChangeText={setNovaSenha}
                            style={styles.input}
                        />

                        {novaSenha !== '' && (
                            <>
                                <Input
                                    placeholder="Confirme a nova senha"
                                    secureTextEntry
                                    value={confirmarNovaSenha}
                                    onChangeText={setConfirmarNovaSenha}
                                    style={styles.input}
                                />

                                <Text style={styles.campoLabel}>Senha atual</Text>
                                <Input
                                    placeholder="Digite sua senha atual"
                                    secureTextEntry
                                    value={senhaAtual}
                                    onChangeText={setSenhaAtual}
                                    style={styles.input}
                                />
                            </>
                        )}

                        <View style={styles.acoesEdicao}>
                            <TouchableOpacity style={styles.botaoCancelar} onPress={cancelarEdicao} disabled={salvando}>
                                <Text style={styles.botaoCancelarTexto}>Cancelar</Text>
                            </TouchableOpacity>

                            <Button
                                label={salvando ? 'Salvando...' : 'Salvar'}
                                onPress={salvarEdicao}
                                style={styles.botaoSalvar}
                            />
                        </View>
                    </>
                )}

                <View style={styles.divisor} />

                <TouchableOpacity style={styles.linhaAcao} onPress={handleSair}>
                    <Ionicons name="log-out-outline" size={20} color="#1B1B1B" />
                    <Text style={styles.linhaAcaoTexto}>Sair</Text>
                </TouchableOpacity>
            </ScrollView>

            <NavigationBar pagina="perfil" resultadoCor={resultadoCor} />
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    centro: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    textoErro: { fontSize: 16, color: '#E74C3C', paddingHorizontal: 24, textAlign: 'center' },

   scrollContent: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
    },

    voltar: { marginBottom: 8 },

    logoWrapper: { alignItems: 'center', justifyContent: 'center', marginTop: 8, marginBottom: 8 },
    logoIcon: { width: 250, height: 250 },

    secaoTitulo: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1B1B1B',
        marginBottom: 16,
    },

    campo: { marginBottom: 16 },
    campoLabel: { fontSize: 14, fontWeight: '600', color: '#1B1B1B', marginBottom: 4 },
    campoValor: { fontSize: 14, color: '#8A8A8A' },

    editarBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#4FA6D8',
        borderRadius: 14,
        paddingHorizontal: 16,
        paddingVertical: 6,
        marginTop: 4,
        marginBottom: 24,
    },
    editarBadgeTexto: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },

    input: {
        width: '100%',
        backgroundColor: '#F2F2F2',
        borderRadius: 12,
        height: 44,
        paddingHorizontal: 16,
        marginBottom: 10,
        fontSize: 14,
        color: '#333333',
    },
    cepWrapper: {
        width: '100%',
        position: 'relative',
        justifyContent: 'center',
    },
    cepLoader: {
        position: 'absolute',
        right: 16,
        top: 12,
    },
    enderecoPreview: {
        color: '#666666',
        fontSize: 12,
        marginBottom: 10,
        marginTop: -4,
    },

    acoesEdicao: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginTop: 8,
        marginBottom: 24,
    },
    botaoCancelar: {
        paddingVertical: 12,
        paddingHorizontal: 16,
    },
    botaoCancelarTexto: { color: '#8A8A8A', fontSize: 14, fontWeight: '600' },
    botaoSalvar: {
        flex: 1,
        backgroundColor: '#4FA6D8',
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },

    divisor: { height: 1, backgroundColor: '#E5E5E5', marginBottom: 16 },

    linhaAcao: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 12,
    },
    linhaAcaoTexto: { fontSize: 15, color: '#1B1B1B' },

    tabBar: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: '#E5E5E5',
        paddingTop: 10,
        paddingBottom: 22,
        backgroundColor: '#FFFFFF',
    },
    tabItem: { flex: 1, alignItems: 'center', gap: 4 },
    tabLabel: { fontSize: 12, color: '#1B1B1B' },
})
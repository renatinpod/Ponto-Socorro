import { Button } from "@/components/Button"
import { Input } from "@/components/Input"
import { router } from 'expo-router'
import { useState } from "react"
import {
    Alert,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    ActivityIndicator,
    Linking
} from "react-native"
import { AppHeader } from '@/components/AppHeader'
import api from '@/utils/api'
import { validarCPF, formatarCPF } from '@/utils/validarCPF'
import { useAuth } from '@/contexts/AuthContext'
import { Ionicons } from '@expo/vector-icons'

const mostrarAlerta = (titulo: string, mensagem: string) => {
    if (Platform.OS === 'web') {
        window.alert(`${titulo}\n\n${mensagem}`)
    } else {
        Alert.alert(titulo, mensagem)
    }
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function Signup() {
    const [nome, setNome] = useState('')
    const [email, setEmail] = useState('')
    const [cpf, setCpf] = useState('')
    const [carteiraDoSus, setCarteiraDoSus] = useState('')
    const [cep, setCep] = useState('')
    const [numero, setNumero] = useState('')
    const [rua, setRua] = useState('')
    const [bairro, setBairro] = useState('')
    const [municipio, setMunicipio] = useState('')
    const [senha, setSenha] = useState('')
    const [confirmarSenha, setConfirmarSenha] = useState('')

    const [mostrarSenha, setMostrarSenha] = useState(false)
    const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false)

    const [buscandoCep, setBuscandoCep] = useState(false)
    const [cnsFocado, setCnsFocado] = useState(false)
    const [senhaFocada, setSenhaFocada] = useState(false)
    const [tentouEnviar, setTentouEnviar] = useState(false)
    const [aceitouTermos, setAceitouTermos] = useState(false)

    const { login } = useAuth()

    const buscarCep = async (valor: string) => {
        const cepFormatado = formatarCEP(valor)
        setCep(cepFormatado)
        const cepLimpo = cepFormatado.replace(/\D/g, '')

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

    const formatarCEP = (valor: string) => {
        const numeros = valor.replace(/\D/g, '').slice(0, 8)
        return numeros.replace(/(\d{5})(\d)/, '$1-$2')
    }

    const formatarCNS = (valor: string) => {
        const numeros = valor.replace(/\D/g, '').slice(0, 15)
        return [
            numeros.slice(0, 3),
            numeros.slice(3, 7),
            numeros.slice(7, 11),
            numeros.slice(11)
        ].filter(Boolean).join(' ')
    }

    const validarCns = (valor: string) => {
        const cnsLimpo = valor.replace(/\D/g, '')
        return cnsLimpo.length === 15
    }

    const criteriosSenha = {
        tamanho: senha.length >= 8,
        maiuscula: /[A-Z]/.test(senha),
        especial: /[!@#$%^&*(),.?":{}|<>_\-+=/\\[\]~`;']/.test(senha),
    }

    const senhaValida =
        criteriosSenha.tamanho &&
        criteriosSenha.maiuscula &&
        criteriosSenha.especial

    const erros = {
        nome: !nome.trim(),
        email: !EMAIL_REGEX.test(email.trim()),
        cpf: !validarCPF(cpf),
        cns: !validarCns(carteiraDoSus),
        cep: !cep.trim() || !rua,
        numero: !numero.trim(),
        senha: !senhaValida,
        confirmarSenha: !confirmarSenha.trim() || senha !== confirmarSenha,
    }

    const temErro = Object.values(erros).some(Boolean)
    const mostrarErros = tentouEnviar

    const getEstiloInput = (campoComErro: boolean) => [
        styles.input,
        mostrarErros && campoComErro && styles.inputComErro,
    ]

    const handleCadastro = async () => {
        setTentouEnviar(true)

        if (temErro) {
            return
        }
        if (!aceitouTermos) {
            mostrarAlerta(
                'Aceite necessário',
                'Leia e aceite os Termos de Uso e a Política de Privacidade para continuar.'
            )
            return
        }

        try {
            await api.post('/api/auth/register', {
                nome,
                email: email.trim().toLowerCase(),
                cpf: cpf.replace(/\D/g, ''),
                carteiraDoSus: carteiraDoSus.replace(/\D/g, ''),
                cep: cep.replace(/\D/g, ''),
                numero,
                rua,
                bairro,
                municipio,
                senha,
                confirmacaoSenha: confirmarSenha,
                aceitouTermos: aceitouTermos,
            })


            const loginResponse = await api.post('/api/auth/login', {
                carteiraDoSus: carteiraDoSus.replace(/\D/g, ''),
                senha,
            })

            await login(
                loginResponse.data.token,
                loginResponse.data.usuario
            )

            mostrarAlerta('Sucesso', 'Conta criada com sucesso!')
            router.push('/')
        } catch (error: any) {
            console.log(
                'Erro:',
                JSON.stringify(error.response?.data)
            )

            mostrarAlerta(
                'Erro',
                error.response?.data?.error ||
                'Erro ao criar conta. Tente novamente.'
            )
        }
    }

    return (
        <View style={styles.background}>
            <AppHeader voltar />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.card}>
                    <Text style={styles.title}>Cadastrar-se</Text>

                    {mostrarErros && temErro && (
                        <Text style={styles.resumoErro}>
                            Verifique os campos destacados em vermelho abaixo.
                        </Text>
                    )}

                    <Input
                        placeholder="Digite seu nome"
                        placeholderTextColor="#7D7D7D"
                        value={nome}
                        onChangeText={setNome}
                        style={getEstiloInput(erros.nome)}
                    />

                    <Input
                        placeholder="Digite seu e-mail"
                        placeholderTextColor="#7D7D7D"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={email}
                        onChangeText={setEmail}
                        style={getEstiloInput(erros.email)}
                    />

                    {mostrarErros && erros.email && email.trim() !== '' && (
                        <Text style={styles.mensagemCampo}>
                            Informe um e-mail válido
                        </Text>
                    )}

                    <Input
                        placeholder="Digite seu CPF"
                        placeholderTextColor="#7D7D7D"
                        keyboardType="numeric"
                        value={cpf}
                        onChangeText={(valor) =>
                            setCpf(formatarCPF(valor))
                        }
                        maxLength={14}
                        style={getEstiloInput(erros.cpf)}
                    />

                    <Input
                        placeholder="Número do CNS"
                        placeholderTextColor="#7D7D7D"
                        keyboardType="default"
                        inputMode="numeric"
                        value={formatarCNS(carteiraDoSus)}
                        onChangeText={(valor) =>
                            setCarteiraDoSus(
                                valor.replace(/\D/g, '').slice(0, 15)
                            )
                        }
                        onFocus={() => setCnsFocado(true)}
                        onBlur={() => setCnsFocado(false)}
                        maxLength={18}
                        style={getEstiloInput(erros.cns)}
                    />

                    {cnsFocado && (
                        <View style={styles.dicaWrapper}>
                            <Text style={styles.dicaTexto}>
                                Não sabe seu CNS? O jeito mais prático é
                                consultar no site gov.br (Meu Cadastro no SUS)
                                usando seu login gov.br. Também dá pra ver
                                no app "Meu SUS Digital" ou no seu cartão
                                físico do SUS.
                            </Text>

                            <TouchableOpacity
                                onPress={() =>
                                    Linking.openURL(
                                        'https://www.gov.br/pt-br/servicos/emitir-cartao-nacional-de-saude'
                                    )
                                }
                                activeOpacity={0.7}
                            >
                                <Text style={styles.dicaLink}>
                                    Abrir gov.br
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    <View style={styles.cepWrapper}>
                        <Input
                            placeholder="Digite seu CEP"
                            placeholderTextColor="#7D7D7D"
                            keyboardType="numeric"
                            value={cep}
                            onChangeText={buscarCep}
                            maxLength={9}
                            style={getEstiloInput(erros.cep)}
                        />

                        {buscandoCep && (
                            <ActivityIndicator
                                style={styles.cepLoader}
                                color="#2A73A0"
                            />
                        )}
                    </View>

                    {rua !== '' && (
                        <View style={styles.enderecoPreviewWrapper}>
                            <Text style={styles.enderecoPreview}>
                                {rua}, {bairro} - {municipio}
                            </Text>
                        </View>
                    )}

                    <Input
                        placeholder="Número da residência"
                        placeholderTextColor="#7D7D7D"
                        keyboardType="numeric"
                        value={numero}
                        onChangeText={setNumero}
                        style={getEstiloInput(erros.numero)}
                    />

                    {/* CAMPO DE SENHA */}
                    <View
                        style={{
                            position: 'relative',
                            width: '100%'
                        }}
                    >
                        <Input
                            placeholder="Digite sua senha"
                            placeholderTextColor="#7D7D7D"
                            secureTextEntry={!mostrarSenha}
                            value={senha}
                            onChangeText={setSenha}
                            onFocus={() => setSenhaFocada(true)}
                            onBlur={() => setSenhaFocada(false)}
                            style={[
                                getEstiloInput(erros.senha),
                                { paddingRight: 50 }
                            ]}
                        />

                        <TouchableOpacity
                            onPress={() =>
                                setMostrarSenha(!mostrarSenha)
                            }
                            accessibilityRole="button"
                            accessibilityLabel={
                                mostrarSenha
                                    ? 'Ocultar senha'
                                    : 'Mostrar senha'
                            }
                            style={{
                                position: 'absolute',
                                right: 12,
                                top: 10,
                                padding: 2
                            }}
                        >
                            <Ionicons
                                name={
                                    mostrarSenha
                                        ? 'eye-off-outline'
                                        : 'eye-outline'
                                }
                                size={22}
                                color="#555555"
                            />
                        </TouchableOpacity>
                    </View>

                    {/* REQUISITOS DA SENHA */}
                    {senhaFocada && (
                        <View style={styles.criteriosWrapper}>
                            <Text
                                style={[
                                    styles.criterioItem,
                                    criteriosSenha.tamanho &&
                                        styles.criterioAtendido
                                ]}
                            >
                                {criteriosSenha.tamanho ? '✓' : '○'} Mínimo 8 caracteres
                            </Text>

                            <Text
                                style={[
                                    styles.criterioItem,
                                    criteriosSenha.maiuscula &&
                                        styles.criterioAtendido
                                ]}
                            >
                                {criteriosSenha.maiuscula ? '✓' : '○'} 1 letra maiúscula
                            </Text>

                            <Text
                                style={[
                                    styles.criterioItem,
                                    criteriosSenha.especial &&
                                        styles.criterioAtendido
                                ]}
                            >
                                {criteriosSenha.especial ? '✓' : '○'} 1 caractere especial
                            </Text>
                        </View>
                    )}

                    {/* CONFIRMAR SENHA */}
                    <View
                        style={{
                            position: 'relative',
                            width: '100%'
                        }}
                    >
                        <Input
                            placeholder="Confirme sua senha"
                            placeholderTextColor="#7D7D7D"
                            secureTextEntry={!mostrarConfirmarSenha}
                            value={confirmarSenha}
                            onChangeText={setConfirmarSenha}
                            style={[
                                getEstiloInput(erros.confirmarSenha),
                                { paddingRight: 50 }
                            ]}
                        />

                        <TouchableOpacity
                            onPress={() =>
                                setMostrarConfirmarSenha(
                                    !mostrarConfirmarSenha
                                )
                            }
                            accessibilityRole="button"
                            accessibilityLabel={
                                mostrarConfirmarSenha
                                    ? 'Ocultar senha'
                                    : 'Mostrar senha'
                            }
                            style={{
                                position: 'absolute',
                                right: 12,
                                top: 10,
                                padding: 2
                            }}
                        >
                            <Ionicons
                                name={
                                    mostrarConfirmarSenha
                                        ? 'eye-off-outline'
                                        : 'eye-outline'
                                }
                                size={22}
                                color="#555555"
                            />
                        </TouchableOpacity>
                    </View>

                    {mostrarErros &&
                        erros.confirmarSenha &&
                        confirmarSenha !== '' &&
                        senha !== confirmarSenha && (
                            <Text style={styles.mensagemCampo}>
                                As senhas não coincidem
                            </Text>
                        )}

                    <TouchableOpacity
                        onPress={() => router.push('/login')}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.footerLink}>
                            Já tem conta? Entre aqui
                        </Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.termosContainer}>
                <TouchableOpacity
                    style={styles.termosCheckbox}
                    onPress={() => setAceitouTermos(!aceitouTermos)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: aceitouTermos }}
                    accessibilityLabel="Li e aceito os Termos de Uso e a Política de Privacidade"
                >
                    <Ionicons
                        name={aceitouTermos ? 'checkbox' : 'square-outline'}
                        size={24}
                        color="#2E73A0"
                    />
                    <Text style={styles.termosTexto}>
                        Li e aceito os Termos de Uso e a Política de Privacidade.
                    </Text>
                </TouchableOpacity>

                <View style={styles.termosLinks}>
                    <TouchableOpacity onPress={() => router.push('/termos' as any)}>
                        <Text style={styles.termosLink}>Termos de Uso</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => router.push('/privacidade' as any)}>
                        <Text style={styles.termosLink}>Política de Privacidade</Text>
                    </TouchableOpacity>
                </View>
            </View>

                <Button
                    label="Cadastrar"
                    onPress={handleCadastro}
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

   scrollContent: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
},

    logoWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },

    logoIcon: {
        width: 180,
        height: 140,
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
        marginTop: -2,
        paddingHorizontal: 8,
    },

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

    enderecoPreviewWrapper: {
        marginTop: -6,
        marginBottom: 10,
        paddingHorizontal: 8,
    },

    enderecoPreview: {
        color: '#E0F2FE',
        fontSize: 12,
        textAlign: 'center',
    },

    dicaWrapper: {
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
        borderRadius: 12,
        padding: 10,
        marginTop: -6,
        marginBottom: 14,
    },

    dicaTexto: {
        color: '#E0F2FE',
        fontSize: 12,
        lineHeight: 17,
        textAlign: 'left',
    },

    dicaLink: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '700',
        textDecorationLine: 'underline',
        marginTop: 6,
    },

    criteriosWrapper: {
        marginTop: -6,
        marginBottom: 12,
        paddingHorizontal: 8,
    },

    criterioItem: {
        color: '#E0F2FE',
        fontSize: 12,
        marginBottom: 2,
    },

    criterioAtendido: {
        color: '#7CFFB2',
        fontWeight: '600',
    },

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

    footerLink: {
        color: '#FFFFFF',
        fontSize: 14,
        marginTop: 10,
        textAlign: 'center',
    },
    termosContainer: {
    width: '100%',
    maxWidth: 340,
    marginTop: 20,
    alignItems: 'center',
},

termosCheckbox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 8,
},

termosTexto: {
    flex: 1,
    color: '#333333',
    fontSize: 13,
    lineHeight: 19,
},

termosLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 18,
    marginTop: 12,
},

termosLink: {
    color: '#2E73A0',
    fontSize: 13,
    fontWeight: '700',
    textDecorationLine: 'underline',
},

})
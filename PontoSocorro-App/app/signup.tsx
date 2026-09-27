import { Button } from "@/components/Button"
import { Input } from "@/components/Input"
import { router } from 'expo-router'
import { useState } from "react"
import { Alert, Platform, ScrollView, StyleSheet, Text, View, TouchableOpacity, ActivityIndicator } from "react-native"
import { AppHeader } from '@/components/AppHeader'
import api from '@/utils/api'
import { useAuth } from '@/contexts/AuthContext'

const mostrarAlerta = (titulo: string, mensagem: string) => {
    if (Platform.OS === 'web') {
        window.alert(`${titulo}\n\n${mensagem}`)
    } else {
        Alert.alert(titulo, mensagem)
    }
}

export default function Signup() {
    const [nome, setNome] = useState('')
    const [cpf, setCpf] = useState('')
    const [carteiraDoSus, setCarteiraDoSus] = useState('')
    const [cep, setCep] = useState('')
    const [numero, setNumero] = useState('')
    const [rua, setRua] = useState('')
    const [bairro, setBairro] = useState('')
    const [municipio, setMunicipio] = useState('')
    const [senha, setSenha] = useState('')
    const [confirmarSenha, setConfirmarSenha] = useState('')
    const [buscandoCep, setBuscandoCep] = useState(false)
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

    const formatarCPF = (valor: string) => {
        const numeros = valor.replace(/\D/g, '').slice(0, 11)
        return numeros.replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
    }

    const formatarCEP = (valor: string) => {
        const numeros = valor.replace(/\D/g, '').slice(0, 8)
        return numeros.replace(/(\d{5})(\d)/, '$1-$2')
    }

    const formatarCNS = (valor: string) => {
        const numeros = valor.replace(/\D/g, '').slice(0, 15)
        return [numeros.slice(0, 3), numeros.slice(3, 7), numeros.slice(7, 11), numeros.slice(11)]
            .filter(Boolean).join(' ')
    }

    // validação, provavelmente vou ter que em uns ngc a mais

    const validarCpf = (valor: string) => {
        const cpfLimpo = valor.replace(/\D/g, '')
        return cpfLimpo.length === 11
    }

    const validarCns = (valor: string) => {
        const cnsLimpo = valor.replace(/\D/g, '')
        return cnsLimpo.length === 15
    }

    const validarSenha = (valor: string) => {
        const temMaiuscula = /[A-Z]/.test(valor)
        const temCaractereEspecial = /[!@#$%^&*(),.?":{}|<>_\-+=/\\[\]~`;']/.test(valor)
        const tamanhoValido = valor.length >= 8

        if (!tamanhoValido) return 'A senha deve ter no mínimo 8 caracteres'
        if (!temMaiuscula) return 'A senha deve conter ao menos uma letra maiúscula'
        if (!temCaractereEspecial) return 'A senha deve conter ao menos um caractere especial'
        return null
    }

    const getCamposFaltando = () => {
        const campos: { valor: string; label: string }[] = [
            { valor: nome, label: 'Nome' },
            { valor: cpf, label: 'CPF' },
            { valor: carteiraDoSus, label: 'Número do CNS' },
            { valor: cep, label: 'CEP' },
            { valor: rua, label: 'Rua' },
            { valor: bairro, label: 'Bairro' },
            { valor: municipio, label: 'Município' },
            { valor: numero, label: 'Número da residência' },
            { valor: senha, label: 'Senha' },
            { valor: confirmarSenha, label: 'Confirmação de senha' },
        ]

        return campos.filter(campo => !campo.valor.trim()).map(campo => campo.label)
    }

    const handleCadastro = async () => {
        const camposFaltando = getCamposFaltando()
        if (camposFaltando.length > 0) {
            mostrarAlerta(
                'Campos obrigatórios',
                `Faltando preencher:\n- ${camposFaltando.join('\n- ')}`
            )
            return
        }

        if (!validarCpf(cpf)) {
            mostrarAlerta('Erro', 'O CPF deve conter 11 dígitos')
            return
        }

        if (!validarCns(carteiraDoSus)) {
            mostrarAlerta('Erro', 'O número do CNS deve conter 15 dígitos')
            return
        }

        const erroSenha = validarSenha(senha)
        if (erroSenha) {
            mostrarAlerta('Erro', erroSenha)
            return
        }

        if (senha !== confirmarSenha) {
            mostrarAlerta('Erro', 'As senhas não coincidem')
            return
        }

        try {
            await api.post('/api/auth/register', {
                nome,
                cpf: cpf.replace(/\D/g, ''),
                carteiraDoSus: carteiraDoSus.replace(/\D/g, ''),
                cep: cep.replace(/\D/g, ''),
                numero,
                rua,
                bairro,
                municipio,
                senha,
                confirmacaoSenha: confirmarSenha,
            })

            const loginResponse = await api.post('/api/auth/login', {
                carteiraDoSus: carteiraDoSus.replace(/\D/g, ''),
                senha,
            })

            await login(loginResponse.data.token, loginResponse.data.usuario)

            mostrarAlerta('Sucesso', 'Conta criada com sucesso!')
            router.push('/')
        } catch (error: any) {
            console.log('Erro:', JSON.stringify(error.response?.data))
            mostrarAlerta('Erro', error.response?.data?.error || 'Erro ao criar conta. Tente novamente.')
        }
    }

    return (
        <View style={styles.background}>
            <AppHeader voltar />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                <View style={styles.card}>
                    <Text style={styles.title}>Cadastrar-se</Text>

                    <Input
                        placeholder="Digite seu nome"
                        placeholderTextColor="#7D7D7D"
                        value={nome}
                        onChangeText={setNome}
                        style={styles.input}
                    />

                    <Input
                        placeholder="Digite seu CPF"
                        placeholderTextColor="#7D7D7D"
                        keyboardType="numeric"
                        value={cpf}
                        onChangeText={(valor) => setCpf(formatarCPF(valor))}
                        maxLength={14}
                        style={styles.input}
                    />

                    <Input
                        placeholder="Número do CNS"
                        placeholderTextColor="#7D7D7D"
                        keyboardType="default"
                        inputMode="numeric"
                        value={formatarCNS(carteiraDoSus)}
                        onChangeText={(valor) => setCarteiraDoSus(valor.replace(/\D/g, '').slice(0, 15))}
                        maxLength={18}
                        style={styles.input}
                    />

                    <View style={styles.cepWrapper}>
                        <Input
                            placeholder="Digite seu CEP"
                            placeholderTextColor="#7D7D7D"
                            keyboardType="numeric"
                            value={cep}
                            onChangeText={buscarCep}
                            maxLength={9}
                            style={styles.input}
                        />
                        {buscandoCep && <ActivityIndicator style={styles.cepLoader} color="#2A73A0" />}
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
                        style={styles.input}
                    />

                    <Input
                        placeholder="Digite sua senha"
                        placeholderTextColor="#7D7D7D"
                        secureTextEntry
                        value={senha}
                        onChangeText={setSenha}
                        style={styles.input}
                    />

                    <Text style={styles.senhaHint}>
                        Mínimo 8 caracteres, com 1 letra maiúscula e 1 caractere especial
                    </Text>

                    <Input
                        placeholder="Confirme sua senha"
                        placeholderTextColor="#7D7D7D"
                        secureTextEntry
                        value={confirmarSenha}
                        onChangeText={setConfirmarSenha}
                        style={styles.input}
                    />

                    <TouchableOpacity onPress={() => router.push('/login')} activeOpacity={0.7}>
                        <Text style={styles.footerLink}>Já tem conta? Entre aqui</Text>
                    </TouchableOpacity>
                </View>

                <Button label="Cadastrar" onPress={handleCadastro} style={styles.button} />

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
    senhaHint: {
        color: '#E0F2FE',
        fontSize: 11,
        textAlign: 'center',
        marginTop: -8,
        marginBottom: 12,
        paddingHorizontal: 8,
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
})

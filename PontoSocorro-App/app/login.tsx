import { Button } from "@/components/Button"
import { Input } from "@/components/Input"
import { router } from 'expo-router'
import { useState } from "react"
import { Alert, ScrollView, StyleSheet, Text, View, TouchableOpacity } from "react-native"
import api from '@/utils/api'
import { AppHeader } from '@/components/AppHeader'
import { useAuth } from '@/contexts/AuthContext'
import { Ionicons } from '@expo/vector-icons'

export default function Login() {
    const [identificador, setIdentificador] = useState('')
    const [senha, setSenha] = useState('')
    const [mostrarSenha, setMostrarSenha] = useState(false)
    const [tentouEnviar, setTentouEnviar] = useState(false)
    const { login } = useAuth()

    const handleIdentificadorChange = (text: string) => {
        const numeros = text.replace(/\D/g, '').slice(0, 15)

        if (numeros.length <= 11) {
            const formatado = numeros
                .replace(/(\d{3})(\d)/, '$1.$2')
                .replace(/(\d{3})(\d)/, '$1.$2')
                .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
            setIdentificador(formatado)
        } else {
            const grupos = [numeros.slice(0, 3), numeros.slice(3, 7), numeros.slice(7, 11), numeros.slice(11)]
            setIdentificador(grupos.filter(Boolean).join(' '))
        }
    }

    const erros = {
        identificador: !identificador.trim(),
        senha: !senha.trim(),
    }

    const temErro = Object.values(erros).some(Boolean)
    const mostrarErros = tentouEnviar

    const getEstiloInput = (campoComErro: boolean) => [
        styles.input,
        mostrarErros && campoComErro && styles.inputComErro,
    ]

    const handleLogin = async () => {
        setTentouEnviar(true)

        if (temErro) {
            return
        }

        try {
            const response = await api.post('/api/auth/login', {
                identificador: identificador.replace(/\D/g, ''),
                senha,
            })

            await login(response.data.token, response.data.usuario)

            Alert.alert('Sucesso', `Bem-vindo(a), ${response.data.usuario.nome}!`)
            router.push('/')
        } catch (error: any) {
            console.log('Erro:', JSON.stringify(error.response?.data))
            Alert.alert('Erro', error.response?.data?.error || 'Erro ao fazer login. Tente novamente.')
        }
    }

    return (
        <View style={styles.background}>
            <AppHeader voltar />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                <View style={styles.card}>
                    <Text style={styles.title}>Entrar</Text>

                    {mostrarErros && temErro && (
                        <Text style={styles.resumoErro}>
                            Preencha os campos destacados em vermelho abaixo.
                        </Text>
                    )}

                    <Input
                        placeholder="CPF ou número do CNS"
                        placeholderTextColor="#7D7D7D"
                        keyboardType="numeric"
                        value={identificador}
                        onChangeText={handleIdentificadorChange}
                        maxLength={18}
                        style={getEstiloInput(erros.identificador)}
                    />

                    <View style={{ position: 'relative', width: '100%' }}>
                    <Input
                        placeholder="Digite sua senha"
                        placeholderTextColor="#7D7D7D"
                        secureTextEntry={!mostrarSenha}
                        value={senha}
                        onChangeText={setSenha}
                        style={[
                            getEstiloInput(erros.senha),
                            { paddingRight: 50 }
                        ]}
                    />

                    <TouchableOpacity
                        onPress={() => setMostrarSenha(!mostrarSenha)}
                        accessibilityRole="button"
                        accessibilityLabel={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                        style={{
                            position: 'absolute',
                            right: 12,
                            top: 12,
                            padding: 2
                        }}
                    >
                        <Ionicons
                            name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
                            size={22}
                            color="#555555"
                        />
                    </TouchableOpacity>
                    </View>

                    <TouchableOpacity onPress={() => router.push('/esqueci-senha')} activeOpacity={0.7}>
                        <Text style={styles.footerLink}>Esqueci minha senha</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => router.push('/signup')} activeOpacity={0.7}>
                        <Text style={styles.footerLink}>Não tem conta? Cadastre-se</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.botaoMunicipio} onPress={() => router.push('/municipio/login')} activeOpacity={0.7}>
                        <Text style={styles.botaoMunicipioTexto}>Sou município</Text>
                    </TouchableOpacity>
                </View>

                <Button label="Entrar" onPress={handleLogin} style={styles.button} />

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
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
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
    button: {
        width: '100%',
        maxWidth: 220,
        marginTop: 24,
        backgroundColor: '#389BD6',
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 4,
    },
    footerLink: {
        color: '#FFFFFF',
        fontSize: 14,
        marginTop: 10,
        textAlign: 'center',
    },
    botaoMunicipio: {
        marginTop: 14,
        paddingVertical: 8,
        paddingHorizontal: 22,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#FFFFFF',
    },
    botaoMunicipioTexto: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '500',
    },
})
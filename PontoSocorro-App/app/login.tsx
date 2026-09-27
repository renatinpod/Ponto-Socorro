import { Button } from "@/components/Button"
import { Input } from "@/components/Input"
import { router } from 'expo-router'
import { useState } from "react"
import { Alert, ScrollView, StyleSheet, Text, View, TouchableOpacity } from "react-native"
import api from '@/utils/api'
import { AppHeader } from '@/components/AppHeader'
import { useAuth } from '@/contexts/AuthContext'

export default function Login() {
    const [carteiraDoSus, setCarteiraDoSus] = useState('')
    const [senha, setSenha] = useState('')
    const { login } = useAuth()

    const handleCNSChange = (text: string) => {
        const numbers = text.replace(/\D/g, '').slice(0, 15)
        const groups = [numbers.slice(0, 3), numbers.slice(3, 7), numbers.slice(7, 11), numbers.slice(11)]
        setCarteiraDoSus(groups.filter(Boolean).join(' '))
    }

    const handleLogin = async () => {
        if (!carteiraDoSus || !senha) {
            Alert.alert('Erro', 'Preencha todos os campos')
            return
        }
        try {
            const response = await api.post('/api/auth/login', {
                carteiraDoSus: carteiraDoSus.replace(/\D/g, ''),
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

                    <Input
                        placeholder="Número do CNS"
                        placeholderTextColor="#7D7D7D"
                        keyboardType="numeric"
                        value={carteiraDoSus}
                        onChangeText={handleCNSChange}
                        maxLength={18}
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

                    <TouchableOpacity onPress={() => router.push('/signup')} activeOpacity={0.7}>
                        <Text style={styles.footerLink}>Não tem conta? Cadastre-se</Text>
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
})

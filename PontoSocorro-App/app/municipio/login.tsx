import { Button } from "@/components/Button"
import { Input } from "@/components/Input"
import { AppHeader } from '@/components/AppHeader'
import api from '@/utils/api'
import { mostrarAlerta } from '@/utils/alerta'
import { useMunicipio } from '@/contexts/MunicipioContext'
import { router } from 'expo-router'
import { useEffect, useState } from "react"
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"

export default function LoginMunicipio() {
    const [codigoIbge, setCodigoIbge] = useState('')
    const [senha, setSenha] = useState('')
    const [tentouEnviar, setTentouEnviar] = useState(false)
    const [enviando, setEnviando] = useState(false)
    const { token, carregando, loginMunicipio } = useMunicipio()

    useEffect(() => {
        if (!carregando && token) {
            router.replace('/municipio')
        }
    }, [carregando, token])

    const erros = {
        codigoIbge: codigoIbge.length !== 7,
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

        setEnviando(true)
        try {
            const response = await api.post('/api/municipio/login', { codigoIbge, senha })
            await loginMunicipio(response.data.token, response.data.municipio)
            router.replace('/municipio')
        } catch (error: any) {
            mostrarAlerta('Erro', error.response?.data?.error || 'Erro ao entrar. Tente novamente.')
        } finally {
            setEnviando(false)
        }
    }

    return (
        <View style={styles.background}>
            <AppHeader voltar />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                <View style={styles.card}>
                    <Text style={styles.title}>Acesso do município</Text>

                    {mostrarErros && temErro && (
                        <Text style={styles.resumoErro}>
                            Preencha os campos destacados em vermelho abaixo.
                        </Text>
                    )}

                    <Input
                        placeholder="Código IBGE do município"
                        placeholderTextColor="#7D7D7D"
                        keyboardType="numeric"
                        value={codigoIbge}
                        onChangeText={(valor) => setCodigoIbge(valor.replace(/\D/g, '').slice(0, 7))}
                        maxLength={7}
                        style={getEstiloInput(erros.codigoIbge)}
                    />

                    <Input
                        placeholder="Digite sua senha"
                        placeholderTextColor="#7D7D7D"
                        secureTextEntry
                        value={senha}
                        onChangeText={setSenha}
                        style={getEstiloInput(erros.senha)}
                    />

                    <TouchableOpacity onPress={() => router.push('/municipio/esqueci-senha' as any)} activeOpacity={0.7}>
                        <Text style={styles.footerLink}>Esqueci minha senha</Text>
                    </TouchableOpacity>
                </View>

                <Button label="Entrar" onPress={handleLogin} disabled={enviando} style={styles.button} />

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
    footerLink: {
        color: '#FFFFFF',
        fontSize: 14,
        marginTop: 6,
        textAlign: 'center',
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
})
import { Button } from "@/components/Button"
import { Input } from "@/components/Input"
import { router } from 'expo-router'
import { useState } from "react"
import { Alert, Image, ScrollView, StyleSheet, Text, View, TouchableOpacity, ActivityIndicator } from "react-native"
import api from '@/utils/api'
import { useAuth } from '@/contexts/AuthContext'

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
            Alert.alert('Erro', 'CEP não encontrado')
            setRua('')
            setBairro('')
            setMunicipio('')
        } finally {
            setBuscandoCep(false)
        }
    }

    const handleCadastro = async () => {
        if (!nome || !cpf || !carteiraDoSus || !cep || !numero || !rua || !bairro || !municipio || !senha || !confirmarSenha) {
            Alert.alert('Erro', 'Preencha todos os campos')
            return
        }
        if (senha !== confirmarSenha) {
            Alert.alert('Erro', 'As senhas não coincidem')
            return
        }
        try {
            await api.post('/api/auth/register', {
                nome,
                cpf,
                carteiraDoSus,
                cep,
                numero,
                rua,
                bairro,
                municipio,
                senha,
                confirmacaoSenha: confirmarSenha,
            })

            const loginResponse = await api.post('/api/auth/login', {
                carteiraDoSus,
                senha,
            })

            await login(loginResponse.data.token, loginResponse.data.usuario)

            Alert.alert('Sucesso', 'Conta criada com sucesso!')
            router.push('/')
        } catch (error: any) {
            console.log('Erro:', JSON.stringify(error.response?.data))
            Alert.alert('Erro', error.response?.data?.error || 'Erro ao criar conta. Tente novamente.')
        }
    }

    return (
        <View style={styles.background}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                
                <View style={styles.logoWrapper}>
                    <Image
                        source={require("../assets/images/LogoPontoSocorro.png")}
                        style={styles.logoIcon}
                        resizeMode="contain"
                    />
                </View>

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
                        onChangeText={setCpf}
                        style={styles.input}
                    />
                    
                    <Input
                        placeholder="Número do CNS"
                        placeholderTextColor="#7D7D7D"
                        keyboardType="numeric"
                        value={carteiraDoSus}
                        onChangeText={setCarteiraDoSus}
                        style={styles.input}
                    />

                    <View style={styles.cepWrapper}>
                        <Input
                            placeholder="Digite seu CEP"
                            placeholderTextColor="#7D7D7D"
                            keyboardType="numeric"
                            value={cep}
                            onChangeText={buscarCep}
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
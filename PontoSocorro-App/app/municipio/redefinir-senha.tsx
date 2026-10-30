import { useState } from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import api from '@/utils/api'
import { AppHeader } from '@/components/AppHeader'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'

const validarSenha = (valor: string) => {
    if (valor.length < 8) return 'A senha deve ter no mínimo 8 caracteres'
    if (!/[A-Z]/.test(valor)) return 'A senha deve conter ao menos uma letra maiúscula'
    if (!/[!@#$%^&*(),.?":{}|<>_\-+=/\\[\]~`;']/.test(valor)) return 'A senha deve conter ao menos um caractere especial'
    return null
}

export default function RedefinirSenhaMunicipio() {
    const { token } = useLocalSearchParams<{ token?: string }>()

    const [novaSenha, setNovaSenha] = useState('')
    const [confirmacao, setConfirmacao] = useState('')
    const [enviando, setEnviando] = useState(false)
    const [concluido, setConcluido] = useState(false)
    const [erro, setErro] = useState<string | null>(null)

    async function handleRedefinir() {
        const erroSenha = validarSenha(novaSenha)
        if (erroSenha) {
            setErro(erroSenha)
            return
        }

        if (novaSenha !== confirmacao) {
            setErro('As senhas não coincidem')
            return
        }

        setErro(null)
        setEnviando(true)

        try {
            await api.post('/api/municipio/redefinir-senha', {
                token,
                novaSenha,
                confirmacaoSenha: confirmacao,
            })
            setConcluido(true)
        } catch (error: any) {
            setErro(error.response?.data?.error || 'Erro ao redefinir a senha. Tente novamente.')
        } finally {
            setEnviando(false)
        }
    }

    return (
        <View style={styles.background}>
            <AppHeader voltar />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={styles.card}>
                    <Text style={styles.title}>Nova senha</Text>

                    {!token ? (
                        <>
                            <Text style={styles.texto}>Link inválido. Peça um novo link de recuperação.</Text>
                            <TouchableOpacity onPress={() => router.replace('/municipio/esqueci-senha' as any)} activeOpacity={0.7}>
                                <Text style={styles.footerLink}>Pedir novo link</Text>
                            </TouchableOpacity>
                        </>
                    ) : concluido ? (
                        <>
                            <Text style={styles.texto}>Senha redefinida com sucesso! Agora você já pode entrar.</Text>
                            <TouchableOpacity onPress={() => router.replace('/municipio/login' as any)} activeOpacity={0.7}>
                                <Text style={styles.footerLink}>Ir para o acesso do município</Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <Text style={styles.texto}>
                                Mínimo de 8 caracteres, com uma letra maiúscula e um caractere especial.
                            </Text>

                            <Input
                                placeholder="Nova senha"
                                placeholderTextColor="#7D7D7D"
                                secureTextEntry
                                value={novaSenha}
                                onChangeText={setNovaSenha}
                                style={[styles.input, erro && styles.inputComErro]}
                            />

                            <Input
                                placeholder="Confirme a nova senha"
                                placeholderTextColor="#7D7D7D"
                                secureTextEntry
                                value={confirmacao}
                                onChangeText={setConfirmacao}
                                style={[styles.input, erro && styles.inputComErro]}
                            />

                            {erro && <Text style={styles.erro}>{erro}</Text>}
                        </>
                    )}
                </View>

                {token && !concluido && (
                    <Button
                        label={enviando ? 'Salvando...' : 'Redefinir senha'}
                        onPress={handleRedefinir}
                        disabled={enviando}
                        style={styles.button}
                    />
                )}
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    background: { flex: 1, backgroundColor: '#FFFFFF' },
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
    title: { fontSize: 22, fontWeight: '500', color: '#FFFFFF', textAlign: 'center', marginBottom: 16 },
    texto: { color: '#FFFFFF', fontSize: 14, textAlign: 'center', marginBottom: 18, lineHeight: 20 },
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
    inputComErro: { borderWidth: 2, borderColor: '#E74C3C', marginBottom: 4 },
    erro: { color: '#FFD9D9', fontSize: 12, textAlign: 'center', marginTop: 4 },
    footerLink: { color: '#FFFFFF', fontSize: 14, marginTop: 10, textAlign: 'center' },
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
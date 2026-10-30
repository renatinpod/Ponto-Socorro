import { useState } from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { router } from 'expo-router'
import api from '@/utils/api'
import { AppHeader } from '@/components/AppHeader'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'

export default function EsqueciSenhaMunicipio() {
    const [codigoIbge, setCodigoIbge] = useState('')
    const [enviando, setEnviando] = useState(false)
    const [enviado, setEnviado] = useState(false)
    const [erro, setErro] = useState<string | null>(null)

    async function handleEnviar() {
        if (codigoIbge.length !== 7) {
            setErro('Informe o código IBGE com 7 dígitos')
            return
        }

        setErro(null)
        setEnviando(true)

        try {
            await api.post('/api/municipio/esqueci-senha', { codigoIbge })
            setEnviado(true)
        } catch (error: any) {
            setErro(error.response?.data?.error || 'Erro ao enviar. Tente novamente.')
        } finally {
            setEnviando(false)
        }
    }

    return (
        <View style={styles.background}>
            <AppHeader voltar />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={styles.card}>
                    <Text style={styles.title}>Recuperar senha</Text>

                    {enviado ? (
                        <>
                            <Text style={styles.texto}>
                                Se o município estiver cadastrado e tiver um e-mail configurado, enviamos um
                                link para redefinir a senha. O link vale por 1 hora. Confira também a caixa de spam.
                            </Text>
                            <TouchableOpacity onPress={() => router.replace('/municipio/login' as any)} activeOpacity={0.7}>
                                <Text style={styles.footerLink}>Voltar para o acesso do município</Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <Text style={styles.texto}>
                                Informe o código IBGE do município. O link para criar uma nova senha será
                                enviado ao e-mail cadastrado para o acesso.
                            </Text>

                            <Input
                                placeholder="Código IBGE do município"
                                placeholderTextColor="#7D7D7D"
                                keyboardType="numeric"
                                value={codigoIbge}
                                onChangeText={(valor) => setCodigoIbge(valor.replace(/\D/g, '').slice(0, 7))}
                                maxLength={7}
                                style={[styles.input, erro && styles.inputComErro]}
                            />

                            {erro && <Text style={styles.erro}>{erro}</Text>}
                        </>
                    )}
                </View>

                {!enviado && (
                    <Button
                        label={enviando ? 'Enviando...' : 'Enviar link'}
                        onPress={handleEnviar}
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
    erro: { color: '#FFD9D9', fontSize: 12, textAlign: 'center' },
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
import { Button } from "@/components/Button"
import { AppHeader } from '@/components/AppHeader'
import api from '@/utils/api'
import { confirmar, mostrarAlerta } from '@/utils/alerta'
import { corrigirTexto } from '@/utils/texto'
import { useMunicipio } from '@/contexts/MunicipioContext'
import { router, useFocusEffect } from 'expo-router'
import { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'

type Unidade = {
    cnes: string
    tipo: string
    nome: string
    horarioDeAtendimento: string | null
    telefone: string | null
    endereco: {
        rua: string
        numero: string
        bairro: string
    }
}

export default function PainelMunicipio() {
    const { municipio, token, carregando: carregandoSessao, logoutMunicipio } = useMunicipio()
    const [unidades, setUnidades] = useState<Unidade[]>([])
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState<string | null>(null)

    useEffect(() => {
        if (!carregandoSessao && !token) {
            router.replace('/municipio/login')
        }
    }, [carregandoSessao, token])

    const sessaoExpirada = useCallback(async () => {
        await logoutMunicipio()
        router.replace('/municipio/login')
    }, [logoutMunicipio])

    const carregar = useCallback(async () => {
        if (!token) return
        setErro(null)
        try {
            const resposta = await api.get<Unidade[]>('/api/municipio/unidades')
            setUnidades(resposta.data.map((unidade) => ({
                ...unidade,
                nome: corrigirTexto(unidade.nome),
                tipo: corrigirTexto(unidade.tipo),
                endereco: {
                    ...unidade.endereco,
                    rua: corrigirTexto(unidade.endereco.rua),
                    bairro: corrigirTexto(unidade.endereco.bairro),
                },
            })))
        } catch (error: any) {
            const status = error.response?.status
            if (status === 401 || status === 403) {
                await sessaoExpirada()
                return
            }
            setErro('Não foi possível carregar as unidades. Tente novamente.')
        } finally {
            setCarregando(false)
        }
    }, [token, sessaoExpirada])

    // Recarrega sempre que a tela volta ao foco (por exemplo, depois de salvar no formulário).
    useFocusEffect(useCallback(() => {
        carregar()
    }, [carregar]))

    async function excluir(unidade: Unidade) {
        const confirmado = await confirmar(
            'Excluir unidade',
            `Excluir "${unidade.nome}" (CNES ${unidade.cnes})? Essa ação não pode ser desfeita.`,
            'Excluir'
        )
        if (!confirmado) return

        try {
            await api.delete(`/api/municipio/unidades/${unidade.cnes}`)
            setUnidades((atual) => atual.filter((item) => item.cnes !== unidade.cnes))
        } catch (error: any) {
            const status = error.response?.status
            if (status === 401 || status === 403) {
                await sessaoExpirada()
                return
            }
            mostrarAlerta('Erro', error.response?.data?.error || 'Não foi possível excluir a unidade.')
        }
    }

    async function sair() {
        await logoutMunicipio()
        router.replace('/login')
    }

    if (carregandoSessao || (token && carregando)) {
        return (
            <View style={styles.centro}>
                <ActivityIndicator size="large" color="#2F80ED" />
            </View>
        )
    }

    return (
        <View style={styles.container}>
            <AppHeader />
            <ScrollView contentContainerStyle={styles.conteudo}>
                <Text style={styles.titulo}>Painel do município</Text>
                {municipio && (
                    <Text style={styles.subtitulo}>{municipio.nome} - {municipio.uf}</Text>
                )}

                <Button
                    label="Nova unidade"
                    onPress={() => router.push('/municipio/unidade')}
                    style={styles.botaoNova}
                />

                {erro && <Text style={styles.textoErro}>{erro}</Text>}

                {!erro && unidades.length === 0 && (
                    <Text style={styles.vazio}>Nenhuma unidade cadastrada ainda.</Text>
                )}

                {unidades.map((unidade) => (
                    <View key={unidade.cnes} style={styles.cardUnidade}>
                        <Text style={styles.nomeUnidade}>{unidade.nome}</Text>
                        <Text style={styles.detalhe}>{unidade.tipo} · CNES {unidade.cnes}</Text>
                        <Text style={styles.detalhe}>
                            {unidade.endereco.rua}, {unidade.endereco.numero}, {unidade.endereco.bairro}
                        </Text>

                        <View style={styles.acoes}>
                            <TouchableOpacity
                                style={styles.botaoEditar}
                                onPress={() => router.push({ pathname: '/municipio/unidade', params: { cnes: unidade.cnes } })}
                                accessibilityRole="button"
                            >
                                <Text style={styles.textoEditar}>Editar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.botaoExcluir}
                                onPress={() => excluir(unidade)}
                                accessibilityRole="button"
                            >
                                <Text style={styles.textoExcluir}>Excluir</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                ))}

                <TouchableOpacity onPress={sair} activeOpacity={0.7}>
                    <Text style={styles.sair}>Sair da conta do município</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    centro: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    conteudo: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 12, paddingBottom: 32 },
    titulo: { textAlign: 'center', fontSize: 20, fontWeight: '700', color: '#17365D', marginTop: 8 },
    subtitulo: { textAlign: 'center', fontSize: 14, color: '#666', marginTop: 4 },
    botaoNova: {
        alignSelf: 'center',
        width: '100%',
        maxWidth: 220,
        marginTop: 16,
        marginBottom: 12,
        backgroundColor: '#389BD6',
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
    },
    textoErro: { color: '#E74C3C', textAlign: 'center', marginVertical: 12 },
    vazio: { color: '#666', textAlign: 'center', marginVertical: 24 },
    cardUnidade: {
        borderWidth: 1,
        borderColor: '#B7B7B7',
        borderRadius: 18,
        backgroundColor: '#FFFFFF',
        padding: 14,
        marginTop: 12,
    },
    nomeUnidade: { fontSize: 16, fontWeight: '700', color: '#1A1A1A' },
    detalhe: { fontSize: 13, color: '#666', marginTop: 3 },
    acoes: { flexDirection: 'row', gap: 10, marginTop: 12 },
    botaoEditar: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#2F80ED',
        borderRadius: 14,
        paddingVertical: 8,
        alignItems: 'center',
    },
    textoEditar: { color: '#2F80ED', fontWeight: '600' },
    botaoExcluir: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#E74C3C',
        borderRadius: 14,
        paddingVertical: 8,
        alignItems: 'center',
    },
    textoExcluir: { color: '#E74C3C', fontWeight: '600' },
    sair: { color: '#2369AA', fontSize: 14, textAlign: 'center', marginTop: 28, textDecorationLine: 'underline' },
})
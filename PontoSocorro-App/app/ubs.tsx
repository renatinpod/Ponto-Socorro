import { useEffect, useState } from 'react'
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Linking,
} from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import api from '@/utils/api'

type Estabelecimento = {
    cnes: string
    tipo: string
    nome: string
    horarioDeAtendimento: string
    telefone: string
    aberto: boolean | null
    endereco: {
        rua: string
        numero: string
        bairro: string
        cep: string
        municipio: string
        complemento: string | null
    }
    servicos: string[]
    equipamentos: string[]
}

export default function Ubs() {
    const { cnes } = useLocalSearchParams<{ cnes: string }>()
    const router = useRouter()

    const [dados, setDados] = useState<Estabelecimento | null>(null)
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState<string | null>(null)

    useEffect(() => {
        async function buscarEstabelecimento() {
            if (!cnes) {
                setErro('CNES não informado')
                setCarregando(false)
                return
            }

            try {
                const response = await api.get(`/api/estabelecimentos/${cnes}`)
                setDados(response.data)
            } catch (error) {
                setErro('Não foi possível carregar as informações da unidade')
            } finally {
                setCarregando(false)
            }
        }

        buscarEstabelecimento()
    }, [cnes])

    function ligar() {
        if (dados?.telefone) {
            Linking.openURL(`tel:${dados.telefone.replace(/\D/g, '')}`)
        }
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
                <Text style={styles.textoErro}>{erro || 'Unidade não encontrada'}</Text>
            </View>
        )
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitulo}>Informações da Unidade</Text>
                <View style={{ width: 24 }} />
            </View>

            <View style={styles.card}>
                <View style={styles.cardTopo}>
                    <View style={styles.iconeUnidade}>
                        <Ionicons name="medkit-outline" size={28} color="#2F80ED" />
                    </View>
                    <View style={styles.infoUnidade}>
                        <Text style={styles.nomeUnidade}>{dados.nome}</Text>
                        <Text style={styles.tipoUnidade}>{dados.tipo}</Text>
                        <Text style={styles.enderecoTexto}>
                            {dados.endereco.rua}, {dados.endereco.numero}, {dados.endereco.bairro}
                        </Text>
                    </View>
                    {dados.aberto !== null && (
                        <View style={[styles.badge, dados.aberto ? styles.badgeAberto : styles.badgeFechado]}>
                            <Text style={styles.badgeTexto}>{dados.aberto ? 'Aberto' : 'Fechado'}</Text>
                        </View>
                    )}
                </View>

                <TouchableOpacity style={styles.botaoLigar} onPress={ligar}>
                    <Ionicons name="call-outline" size={18} color="#2F80ED" />
                    <Text style={styles.botaoLigarTexto}>Ligar</Text>
                </TouchableOpacity>
            </View>

            {dados.servicos.length > 0 && (
                <View style={styles.secao}>
                    <Text style={styles.secaoTitulo}>Serviços disponíveis</Text>
                    <View style={styles.grid}>
                        {dados.servicos.map((servico) => (
                            <View key={servico} style={styles.gridItem}>
                                <Ionicons name="checkmark-circle-outline" size={20} color="#2F80ED" />
                                <Text style={styles.gridItemTexto}>{servico}</Text>
                            </View>
                        ))}
                    </View>
                </View>
            )}

            {dados.equipamentos.length > 0 && (
                <View style={styles.secao}>
                    <Text style={styles.secaoTitulo}>Equipamentos</Text>
                    <View style={styles.grid}>
                        {dados.equipamentos.map((equipamento) => (
                            <View key={equipamento} style={styles.equipamentoItem}>
                                <Ionicons name="hardware-chip-outline" size={20} color="#fff" />
                                <Text style={styles.equipamentoTexto}>{equipamento}</Text>
                            </View>
                        ))}
                    </View>
                </View>
            )}

            <View style={styles.secao}>
                <Text style={styles.secaoTitulo}>Horário de atendimento</Text>
                <View style={styles.horarioBox}>
                    <Ionicons name="time-outline" size={20} color="#2F80ED" />
                    <Text style={styles.horarioTexto}>{dados.horarioDeAtendimento}</Text>
                </View>
            </View>
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F7FA' },
    centro: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    textoErro: { fontSize: 16, color: '#E74C3C', paddingHorizontal: 24, textAlign: 'center' },

    header: {
        backgroundColor: '#2F80ED',
        paddingTop: 50,
        paddingBottom: 20,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerTitulo: { color: '#fff', fontSize: 18, fontWeight: '600' },

    card: {
        backgroundColor: '#fff',
        margin: 16,
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 2,
    },
    cardTopo: { flexDirection: 'row', alignItems: 'flex-start' },
    iconeUnidade: {
        width: 48,
        height: 48,
        borderRadius: 8,
        backgroundColor: '#EAF2FE',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    infoUnidade: { flex: 1 },
    nomeUnidade: { fontSize: 16, fontWeight: '700', color: '#1A1A1A' },
    tipoUnidade: { fontSize: 13, color: '#666', marginTop: 2 },
    enderecoTexto: { fontSize: 13, color: '#666', marginTop: 4 },

    badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    badgeAberto: { backgroundColor: '#E4F7E9' },
    badgeFechado: { backgroundColor: '#FBE4E4' },
    badgeTexto: { fontSize: 12, fontWeight: '600', color: '#219653' },

    botaoLigar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#2F80ED',
        borderRadius: 8,
        paddingVertical: 8,
        marginTop: 16,
        gap: 6,
    },
    botaoLigarTexto: { color: '#2F80ED', fontWeight: '600' },

    secao: { marginHorizontal: 16, marginBottom: 16 },
    secaoTitulo: { fontSize: 15, fontWeight: '700', color: '#1A1A1A', marginBottom: 10 },

    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    gridItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 8,
        paddingVertical: 8,
        paddingHorizontal: 10,
        gap: 6,
        width: '47%',
    },
    gridItemTexto: { fontSize: 12, color: '#333', flexShrink: 1 },

    equipamentoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2F80ED',
        borderRadius: 8,
        paddingVertical: 10,
        paddingHorizontal: 10,
        gap: 6,
        width: '47%',
    },
    equipamentoTexto: { fontSize: 12, color: '#fff', flexShrink: 1 },

    horarioBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 12,
        gap: 8,
    },
    horarioTexto: { fontSize: 13, color: '#333' },
})
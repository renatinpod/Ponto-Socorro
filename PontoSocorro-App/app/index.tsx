import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import { Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import api from '@/utils/api'
import { useAuth } from '@/contexts/AuthContext'
//vcs vao dar npx expo start na pasta PontoSocorro-App e npm run dev na pasta PontoSocorro-Backend
//vcs tbm precisam mudar o ip no arquivo src/utils/api.ts para o ip da maquina de vcs, que pode ser visto com o comando ipconfig no terminal
//depois eu vou ver essa questao do css para ver se vai usar ele ou tailwind e passar o pente fino no codigo, mas por enquanto o app ja ta funcional e vcs podem testar a parte de cadastro, login e avaliacao de sintomas
//falta a parte de geolocalização e de perfil, alem de arrumar algumas paginas para se o usuario esta ou nao cadastrado
//o banco de dados esta ABSURDAMENTE grande e tem q cadastrar as UBSs por fora no phpMyAdmin pelo ngc de importar la ->É SÓ IMPORTAR<-
//o banco ta nos arquivos .sql, testem na maquina de vcs e me falem se ta funcionando, pq eu testei aqui e ta funcionando, mas nao sei se vai funcionar na maquina de vcs
type Protocolo = {
    id: string
    titulo: string
    palavras_chave: string
}
const normalizar = (s: string) =>
    s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
const IGNORAR = new Set(['de', 'da', 'do', 'das', 'dos', 'na', 'no', 'nas', 'nos', 'em', 'e', 'o', 'a', 'com', 'meu', 'minha', 'um', 'uma', 'que', 'para', 'pra'])

export default function Index() {
    const { usuario, carregando } = useAuth()
    const [busca, setBusca] = useState('')
    const [protocolos, setProtocolos] = useState<Protocolo[]>([])
    const [filtrados, setFiltrados] = useState<Protocolo[]>([])
    const [selecionado, setSelecionado] = useState<Protocolo | null>(null)

    useEffect(() => {
        async function carregarProtocolos() {
            try {
                const response = await api.get('/api/protocolos')
                setProtocolos(response.data)
            } catch (error) {
                console.log('Erro ao carregar protocolos:', error)
            }
        }
        carregarProtocolos()
    }, [])

    const buscar = (texto: string) => {
        setBusca(texto)
        setSelecionado(null)

        const consulta = normalizar(texto)
        const palavras = consulta.split(/\s+/).filter((w) => w.length > 1 && !IGNORAR.has(w))
        if (palavras.length === 0) {
            setFiltrados([])
            return
        }

        const achados: { p: Protocolo; score: number }[] = []
        for (const p of protocolos) {
            const titulo = normalizar(p.titulo)
            const chaves = normalizar(p.palavras_chave ?? '')
            if (!palavras.every((w) => (titulo + ' ' + chaves).includes(w))) continue

            let score = 0
            if (chaves.split(',').map((t) => t.trim()).includes(consulta)) score += 5
            if (chaves.includes(consulta)) score += 3
            if (palavras.every((w) => titulo.includes(w))) score += 2
            achados.push({ p, score })
        }
        achados.sort((a, b) => b.score - a.score)
        setFiltrados(achados.map((a) => a.p))
    }

    const selecionarProtocolo = (protocolo: Protocolo) => {
        setSelecionado(protocolo)
        setBusca(protocolo.titulo)
        setFiltrados([])
    }

    const handleIniciarAvaliacao = () => {
        if (!selecionado) return
        router.push({
            pathname: '/avaliacao',
            params: { protocoloId: selecionado.id }
        })
    }

    const handleEmergencia = () => {
        router.push('/emergencia')
    }

    return (
        <View style={styles.background}>
            <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">

                <View style={styles.logoWrapper}>
                    <Image
                        source={require("../assets/images/LogoPontoSocorro.png")}
                        style={styles.logoIcon}
                        resizeMode="contain"
                    />
                </View>

                <Text style={styles.title}>Como você está se sentindo?</Text>
                <Text style={styles.subtitle}>
                    Descreva seu primeiro sintoma para receber orientação e o melhor encaminhamento.
                </Text>

                <View style={styles.searchWrapper}>
                    <Ionicons name="search" size={18} color="#8A8A8A" style={styles.searchIcon} />
                    <TextInput
                        placeholder="Ex: dor de cabeça, febre, tontura..."
                        placeholderTextColor="#9A9A9A"
                        value={busca}
                        onChangeText={buscar}
                        style={styles.searchInput}
                    />
                </View>

                {filtrados.length > 0 && (
                    <View style={styles.dropdown}>
                        {filtrados.map((item) => (
                            <TouchableOpacity
                                key={item.id}
                                style={styles.dropdownItem}
                                onPress={() => selecionarProtocolo(item)}
                            >
                                <Text style={styles.dropdownItemText}>{item.titulo}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                <TouchableOpacity
                    style={[styles.primaryButton, !selecionado && styles.primaryButtonDisabled]}
                    onPress={handleIniciarAvaliacao}
                    disabled={!selecionado}
                >
                    <Text style={styles.primaryButtonText}>Iniciar avaliação de sintomas</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.emergencyButton} onPress={handleEmergencia}>
                    <Text style={styles.emergencyButtonText}>EMERGÊNCIA</Text>
                </TouchableOpacity>
            </ScrollView>

            {!carregando && (
                usuario ? (
                    <View style={styles.tabBar}>
                        <TouchableOpacity style={styles.tabItem} onPress={() => router.push('/')}>
                            <Ionicons name="home" size={22} color="#1B1B1B" />
                            <Text style={styles.tabLabel}>Início</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.tabItem} onPress={() => router.push('/perfil')}>
                            <Ionicons name="person-outline" size={22} color="#1B1B1B" />
                            <Text style={styles.tabLabel}>Perfil</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View style={styles.cadastroBar}>
                        <TouchableOpacity style={styles.cadastroButton} onPress={() => router.push('/signup')}>
                            <Text style={styles.cadastroButtonText}>Cadastrar-se</Text>
                        </TouchableOpacity>
                    </View>
                )
            )}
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
        paddingHorizontal: 24,
        paddingTop: 32,
        paddingBottom: 24,
    },
    logoWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    logoIcon: {
        width: 3500,
        height: 280,
    },
    title: {
        fontSize: 26,
        fontWeight: '800',
        color: '#1B1B1B',
        lineHeight: 32,
    },
    subtitle: {
        fontSize: 14,
        color: '#6B6B6B',
        marginTop: 10,
        lineHeight: 20,
    },
    searchWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#B9E4D8',
        borderRadius: 14,
        paddingHorizontal: 14,
        height: 52,
        marginTop: 32,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: '#333333',
    },
    dropdown: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 14,
        marginTop: 8,
        overflow: 'hidden',
    },
    dropdownItem: {
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    dropdownItemText: {
        fontSize: 14,
        color: '#333333',
    },
    primaryButton: {
        backgroundColor: '#4FA6D8',
        borderRadius: 16,
        height: 54,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 28,
    },
    primaryButtonDisabled: {
        backgroundColor: '#B9D9EA',
    },
    primaryButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
    emergencyButton: {
        backgroundColor: '#E8262A',
        borderRadius: 16,
        height: 54,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 16,
    },
    emergencyButtonText: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    testButton: {
        backgroundColor: '#FFF3CD',
        borderRadius: 12,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 16,
        borderWidth: 1,
        borderColor: '#E0C25A',
    },
    testButtonText: {
        color: '#8A6D00',
        fontSize: 13,
        fontWeight: '600',
    },
    tabBar: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: '#E5E5E5',
        paddingTop: 10,
        paddingBottom: 22,
        backgroundColor: '#FFFFFF',
    },
    tabItem: {
        flex: 1,
        alignItems: 'center',
        gap: 4,
    },
    tabLabel: {
        fontSize: 12,
        color: '#1B1B1B',
    },
    cadastroBar: {
        borderTopWidth: 1,
        borderTopColor: '#E5E5E5',
        paddingTop: 16,
        paddingBottom: 22,
        paddingHorizontal: 24,
        backgroundColor: '#FFFFFF',
    },
    cadastroButton: {
        backgroundColor: '#4FA6D8',
        borderRadius: 16,
        height: 54,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cadastroButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
})
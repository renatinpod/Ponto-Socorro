
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native'

import api from '@/utils/api'
import { AppHeader } from '@/components/AppHeader'
import { NavigationBar } from '@/components/NavigationBar'

type Protocolo = {
    id: string
    titulo: string
    palavras_chave: string
}

// Remove acentos e diferenciações entre maiúsculas e minúsculas.
const normalizar = (s: string) =>
    s.normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()

// Nomes populares mostrados na pesquisa.
// Os IDs e as regras dos protocolos continuam iguais.
const NOMES_POPULARES: Record<string, string> = {
    'cefaleia': 'Dor de cabeça',
    'dor-abdominal-adulto': 'Dor na barriga (adulto)',
}

const nomeExibicao = (p: Protocolo) =>
    NOMES_POPULARES[p.id] ?? p.titulo

const termosChave = (p: Protocolo) =>
    (p.palavras_chave ?? '')
        .split(',')
        .map((t) => normalizar(t))
        .filter(Boolean)

const IGNORAR = new Set([
    'de', 'da', 'do', 'das', 'dos',
    'na', 'no', 'nas', 'nos',
    'em', 'e', 'o', 'a', 'com',
    'meu', 'minha', 'um', 'uma',
    'que', 'para', 'pra'
])

export default function Index() {
    const [busca, setBusca] = useState('')
    const [protocolos, setProtocolos] =
        useState<Protocolo[]>([])
    const [filtrados, setFiltrados] =
        useState<Protocolo[]>([])
    const [selecionado, setSelecionado] =
        useState<Protocolo | null>(null)

    useEffect(() => {
        async function carregarProtocolos() {
            try {
                const response = await api.get('/api/protocolos')
                setProtocolos(response.data)
            } catch (error) {
                console.log(
                    'Erro ao carregar protocolos:',
                    error
                )
            }
        }

        carregarProtocolos()
    }, [])

    const buscar = (texto: string) => {
        setBusca(texto)
        setSelecionado(null)

        const consulta = normalizar(texto)

        const palavras = consulta
            .split(/\s+/)
            .filter(
                (w) =>
                    w.length > 1 &&
                    !IGNORAR.has(w)
            )

        if (palavras.length === 0) {
            setFiltrados([])
            return
        }

        const achados: {
            p: Protocolo
            score: number
        }[] = []

        for (const p of protocolos) {
            const titulo = normalizar(p.titulo)
            const popular = normalizar(nomeExibicao(p))
            const termos = termosChave(p)

            const candidatos = [
                titulo,
                popular,
                ...termos
            ]

            // Exige que as palavras estejam em uma mesma opção.
            const combina = candidatos.some((c) =>
                palavras.every((w) => c.includes(w))
            )

            if (!combina) continue

            let score = 0

            if (
                popular === consulta ||
                titulo === consulta
            ) {
                score = 100
            } else if (termos.includes(consulta)) {
                score = 90
            } else if (popular.startsWith(consulta)) {
                score = 75
            } else if (titulo.startsWith(consulta)) {
                score = 65
            } else if (
                termos.some((t) => t.startsWith(consulta))
            ) {
                score = 55
            } else if (popular.includes(consulta)) {
                score = 45
            } else if (titulo.includes(consulta)) {
                score = 35
            } else {
                score = 25
            }

            achados.push({ p, score })
        }

        achados.sort(
            (a, b) =>
                b.score - a.score ||
                nomeExibicao(a.p).localeCompare(
                    nomeExibicao(b.p),
                    'pt-BR'
                )
        )

        setFiltrados(achados.map((a) => a.p))
    }

    const selecionarProtocolo = (
        protocolo: Protocolo
    ) => {
        setSelecionado(protocolo)
        setBusca(nomeExibicao(protocolo))
        setFiltrados([])
    }

    const handleIniciarAvaliacao = () => {
        if (!selecionado) return

        router.push({
            pathname: '/avaliacao',
            params: {
                protocoloId: selecionado.id
            }
        })
    }

    const handleEmergencia = () => {
        router.push({
            pathname: '/emergencia',
            params: {
                resultadoCor: 'vermelho'
            }
        })
    }

    return (
        <View style={styles.background}>
            <AppHeader />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={styles.title}>
                    Como você está se sentindo?
                </Text>

                <Text style={styles.subtitle}>
                    Descreva seu primeiro sintoma para
                    receber orientação e o melhor
                    encaminhamento.
                </Text>

                <View style={styles.searchWrapper}>
                    <Ionicons
                        name="search"
                        size={18}
                        color="#8A8A8A"
                        style={styles.searchIcon}
                    />

                    <TextInput
                        placeholder="Ex: dor de cabeça, dor de ouvido, dor dentária..."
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
                                onPress={() =>
                                    selecionarProtocolo(item)
                                }
                            >
                                <Text
                                    style={
                                        styles.dropdownItemText
                                    }
                                >
                                    {nomeExibicao(item)}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                <TouchableOpacity
                    style={[
                        styles.primaryButton,
                        !selecionado &&
                            styles.primaryButtonDisabled
                    ]}
                    onPress={handleIniciarAvaliacao}
                    disabled={!selecionado}
                >
                    <Text
                        style={styles.primaryButtonText}
                    >
                        Iniciar avaliação de sintomas
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.emergencyButton}
                    onPress={handleEmergencia}
                >
                    <Text
                        style={styles.emergencyButtonText}
                    >
                        EMERGÊNCIA
                    </Text>
                </TouchableOpacity>
            </ScrollView>

            <NavigationBar pagina="inicio" />
        </View>
    )
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
        backgroundColor: '#FFFFFF'
    },

    scrollContent: {
        flexGrow: 1,
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
        paddingHorizontal: 24,
        paddingTop: 32,
        paddingBottom: 24
    },

    title: {
        fontSize: 26,
        fontWeight: '800',
        color: '#1B1B1B',
        lineHeight: 32
    },

    subtitle: {
        fontSize: 14,
        color: '#6B6B6B',
        marginTop: 10,
        lineHeight: 20
    },

    searchWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#B9E4D8',
        borderRadius: 14,
        paddingHorizontal: 14,
        height: 52,
        marginTop: 32
    },

    searchIcon: {
        marginRight: 8
    },

    searchInput: {
        flex: 1,
        fontSize: 14,
        color: '#333333',
        borderWidth: 0
    },

    dropdown: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 14,
        marginTop: 8,
        overflow: 'hidden'
    },

    dropdownItem: {
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0'
    },

    dropdownItemText: {
        fontSize: 14,
        color: '#333333'
    },

    primaryButton: {
        backgroundColor: '#4FA6D8',
        borderRadius: 16,
        height: 54,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 28
    },

    primaryButtonDisabled: {
        backgroundColor: '#B9D9EA'
    },

    primaryButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700'
    },

    emergencyButton: {
        backgroundColor: '#E8262A',
        borderRadius: 16,
        height: 54,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 16
    },

    emergencyButtonText: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: '800',
        letterSpacing: 0.5
    }
})

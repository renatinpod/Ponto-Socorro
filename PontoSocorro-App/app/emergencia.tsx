import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'
import { router } from 'expo-router'
import { useState } from 'react'
import { Image, Linking, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'

type Unidade = {
    nome: string
    tipo: string
    horario: string
    distancia: string
    telefone?: string
    latitude?: number
    longitude?: number
}

export default function Emergencia() {
    const [unidade] = useState<Unidade>({   //ta estatico
        nome: 'Casa de Caridade',
        tipo: 'Hospital',
        horario: 'Aberto 24 horas',
        distancia: '6,7 km de distância',
        telefone: '',
        latitude: undefined,
        longitude: undefined,
    })

    const handleAcionarSamu = () => {
        Linking.openURL('tel:192')
    }

    const handleVerNoMapa = () => {
        //fazer ainda
    }

    const handleLigarParaUnidade = () => {
        if (unidade.telefone) {
            Linking.openURL(`tel:${unidade.telefone}`)
        }
    }

    return (
        <View style={styles.screen}>
            <SafeAreaView style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>Ponto de emergência{'\n'}mais próximo</Text>

                <Image source={require("../assets/images/LogoPontoSocorro.png")} style={styles.logo} />
            </SafeAreaView>

            <View style={styles.body}>
                <Text style={styles.sectionTitle}>EMERGÊNCIA</Text>

                <View style={styles.unidadeCard}>
                    <MaterialCommunityIcons name="hospital-building" size={40} color="#111" />

                    <View style={styles.unidadeInfo}>
                        <Text style={styles.unidadeNome}>{unidade.nome}</Text>
                        <Text style={styles.unidadeDetalhe}>{unidade.tipo}</Text>
                        <Text style={styles.unidadeDetalhe}>{unidade.horario}</Text>
                        <Text style={styles.unidadeDetalhe}>{unidade.distancia}</Text>
                    </View>
                </View>

                <View style={styles.actionsCard}>
                    <TouchableOpacity style={styles.actionButton} onPress={handleAcionarSamu}>
                        <Text style={styles.actionButtonText}>Acionar SAMU</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButton} onPress={handleVerNoMapa}>
                        <Text style={styles.actionButtonText}>Ver no mapa</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButton} onPress={handleLigarParaUnidade}>
                        <Text style={styles.actionButtonText}>Ligar para a unidade</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.bottomNav}>
                <TouchableOpacity style={styles.navItem} onPress={() => router.push('/')}>
                    <Ionicons name="home-outline" size={24} color="#333" />
                    <Text style={styles.navLabel}>Início</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.navItem} onPress={() => router.push('/signup')}>
                    <Ionicons name="person-circle-outline" size={24} color="#333" />
                    <Text style={styles.navLabel}>Perfil</Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: '#FFF',
    },
    header: {
        backgroundColor: '#F2665F',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 24,
    },
    headerTitle: {
        flex: 1,
        color: '#FFF',
        fontSize: 16,
        fontWeight: '700',
        textAlign: 'center',
    },
    logo: {
        width: 40,
        height: 40,
        resizeMode: 'contain',
    },
    body: {
        flex: 1,
        marginTop: -16,
        backgroundColor: '#FFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 20,
        paddingTop: 20,
    },
    sectionTitle: {
        textAlign: 'center',
        fontSize: 15,
        fontWeight: '600',
        color: '#222',
        marginBottom: 16,
        letterSpacing: 1,
    },
    unidadeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#EEE',
        borderRadius: 16,
        padding: 14,
        gap: 12,
        marginBottom: 24,
    },
    unidadeInfo: {
        flex: 1,
    },
    unidadeNome: {
        fontSize: 15,
        fontWeight: '700',
        color: '#111',
        marginBottom: 2,
    },
    unidadeDetalhe: {
        fontSize: 12.5,
        color: '#555',
    },
    actionsCard: {
        gap: 16,
    },
    actionButton: {
        backgroundColor: '#E63946',
        borderRadius: 999,
        paddingVertical: 16,
        alignItems: 'center',
    },
    actionButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '700',
    },
    bottomNav: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingVertical: 14,
        borderTopWidth: 1,
        borderTopColor: '#EEE',
    },
    navItem: {
        alignItems: 'center',
        gap: 2,
    },
    navLabel: {
        fontSize: 11,
        color: '#333',
    },
})
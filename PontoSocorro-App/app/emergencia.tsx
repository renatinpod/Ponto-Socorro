import { Ionicons } from '@expo/vector-icons'
import { router, useLocalSearchParams } from 'expo-router'
import * as Location from 'expo-location'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import api from '@/utils/api'
import { AppHeader } from '@/components/AppHeader'
import { NavigationBar } from '@/components/NavigationBar'
import { Coordenadas, Estabelecimento, distanciaEmKm, enderecoCompleto, urlDaRota } from '@/utils/localizacao'
import { registrarUnidadesRecomendadas } from '@/utils/auditoria'

export default function Emergencia() {
    const { resultadoCor, chaveAuditoria } =
        useLocalSearchParams<{
            resultadoCor?: string
            chaveAuditoria?: string
        }>()

    const [hospitais, setHospitais] = useState<Estabelecimento[]>([])
    const [posicao, setPosicao] = useState<Coordenadas | null>(null)
    const [carregando, setCarregando] = useState(true)
    const [aviso, setAviso] = useState('')

    useEffect(() => {
        let ativo = true

        async function carregar() {
            try {
                const resposta = await api.get<Estabelecimento[]>(
                    '/api/estabelecimentos?tipo=hospital'
                )

                if (ativo) setHospitais(resposta.data)

            } catch {
                if (ativo) setAviso(
                    'Não foi possível carregar os hospitais. Confira sua conexão.'
                )
            }

            try {
                const permissao =
                    await Location.requestForegroundPermissionsAsync()

                if (permissao.granted) {
                    const atual =
                        await Location.getCurrentPositionAsync({
                            accuracy: Location.Accuracy.Balanced
                        })

                    if (ativo) setPosicao(atual.coords)

                } else if (ativo) {
                    setAviso(
                        'Sem permissão de GPS. Confira o hospital no mapa antes de sair.'
                    )
                }

            } catch {
                if (ativo) setAviso(
                    'GPS indisponível. Confira o hospital no mapa antes de sair.'
                )

            } finally {
                if (ativo) setCarregando(false)
            }
        }

        carregar()

        return () => {
            ativo = false
        }
    }, [])

    const comCoordenadas = hospitais.filter(
        (hospital) => hospital.coordenadas
    )

    const hospital = posicao && comCoordenadas.length
        ? [...comCoordenadas].sort((a, b) =>
            distanciaEmKm(posicao, a.coordenadas!) -
            distanciaEmKm(posicao, b.coordenadas!)
        )[0]
        : hospitais[0]

    const distancia = hospital?.coordenadas && posicao
        ? distanciaEmKm(posicao, hospital.coordenadas)
        : null

    const cnesHospital = hospital?.cnes

    // Registra o hospital efetivamente apresentado ao usuário.
    // Funciona para avaliações logadas e anônimas.
    useEffect(() => {
        if (
            carregando ||
            !chaveAuditoria ||
            !cnesHospital
        ) return

        void registrarUnidadesRecomendadas(
            chaveAuditoria,
            [
                {
                    cnes: String(cnesHospital),
                    criterio: 'encaminhamento_hospitalar'
                }
            ]
        )

    }, [
        carregando,
        chaveAuditoria,
        cnesHospital
    ])

    async function abrirMapa() {
        if (!hospital) return

        const destino = hospital.coordenadas
            ? hospital.coordenadas.latitude + ',' +
              hospital.coordenadas.longitude
            : enderecoCompleto(hospital.endereco)

        const origem = posicao
            ? posicao.latitude + ',' + posicao.longitude
            : undefined

        try {
            await Linking.openURL(
                urlDaRota(destino, origem)
            )

        } catch {
            Alert.alert(
                'Mapa indisponível',
                'Confira se há um navegador ou aplicativo de mapas no celular.'
            )
        }
    }

    function ligarHospital() {
        if (hospital?.telefone) {
            Linking.openURL(
                'tel:' + hospital.telefone.replace(/\D/g, '')
            )
        } else {
            Alert.alert(
                'Telefone indisponível',
                'O hospital não possui telefone cadastrado.'
            )
        }
    }

    return (
        <View style={styles.tela}>
            <AppHeader voltar />

            <ScrollView contentContainerStyle={styles.conteudo}>

                <Text style={styles.titulo}>
                    {posicao
                        ? 'Ponto de emergência mais próximo'
                        : 'Atendimento de emergência'}
                </Text>

                <Text style={styles.alerta}>
                    EMERGÊNCIA
                </Text>

                {carregando ? (
                    <ActivityIndicator
                        size="large"
                        color="#E8262A"
                    />
                ) : (
                    <>
                        {aviso ? (
                            <Text style={styles.aviso}>
                                {aviso}
                            </Text>
                        ) : null}

                        {hospital ? (
                            <TouchableOpacity
                                style={styles.card}
                                onPress={() => router.push({
                                    pathname: '/ubs',
                                    params: {
                                        cnes: hospital.cnes,
                                        origem: 'atual',
                                        resultadoCor:
                                            resultadoCor || 'vermelho',
                                    },
                                })}
                                accessibilityRole="button"
                                accessibilityLabel={
                                    'Ver informações de ' +
                                    hospital.nome
                                }
                            >
                                <Ionicons
                                    name="business-outline"
                                    size={54}
                                    color="#1A1A1A"
                                />

                                <View style={styles.informacoes}>
                                    <Text style={styles.nome}>
                                        {hospital.nome}
                                    </Text>

                                    <Text style={styles.texto}>
                                        Hospital
                                    </Text>

                                    <Text style={styles.texto}>
                                        {hospital.horarioDeAtendimento ||
                                            'Consulte o horário'}
                                    </Text>

                                    <Text style={styles.distancia}>
                                        {distancia !== null
                                            ? distancia.toFixed(1) +
                                              ' km em linha reta'
                                            : 'Toque para ver informações'}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        ) : (
                            <Text style={styles.aviso}>
                                Nenhum hospital está cadastrado.
                            </Text>
                        )}
                    </>
                )}

                <View style={styles.acoes}>

                    <TouchableOpacity
                        style={styles.botao}
                        onPress={() =>
                            Linking.openURL('tel:192')
                        }
                    >
                        <Text style={styles.botaoTexto}>
                            Acionar SAMU 192
                        </Text>
                    </TouchableOpacity>

                    {!carregando && (
                        <>
                            <TouchableOpacity
                                style={styles.botao}
                                onPress={abrirMapa}
                                disabled={!hospital}
                            >
                                <Text style={styles.botaoTexto}>
                                    Ver no mapa
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.botao}
                                onPress={ligarHospital}
                                disabled={!hospital}
                            >
                                <Text style={styles.botaoTexto}>
                                    Ligar para a unidade
                                </Text>
                            </TouchableOpacity>
                        </>
                    )}

                </View>

            </ScrollView>

            <NavigationBar
                resultadoCor={resultadoCor || 'vermelho'}
            />
        </View>
    )
}

const styles = StyleSheet.create({
    tela: {
        flex: 1,
        backgroundColor: '#FFFFFF'
    },

    conteudo: {
        flexGrow: 1,
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
        paddingHorizontal: 16,
        paddingBottom: 24,
    },

    titulo: {
        color: '#17365D',
        textAlign: 'center',
        fontSize: 20,
        fontWeight: '700',
        marginTop: 6
    },

    alerta: {
        textAlign: 'center',
        marginTop: 12,
        marginBottom: 18,
        fontSize: 18,
        color: '#C62828'
    },

    aviso: {
        color: '#953838',
        textAlign: 'center',
        marginVertical: 10
    },

    card: {
        borderWidth: 1,
        borderColor: '#A8A8A8',
        borderRadius: 18,
        padding: 18,
        flexDirection: 'row',
        gap: 20,
        alignItems: 'center',
        minHeight: 138
    },

    informacoes: {
        flex: 1
    },

    nome: {
        fontSize: 16,
        fontWeight: '700',
        color: '#222'
    },

    texto: {
        fontSize: 13,
        marginTop: 4,
        color: '#333'
    },

    distancia: {
        fontSize: 13,
        marginTop: 4,
        fontWeight: '700',
        color: '#222'
    },

    acoes: {
        borderWidth: 1,
        borderColor: '#B8B8B8',
        borderRadius: 18,
        padding: 24,
        gap: 18,
        marginTop: 25
    },

    botao: {
        backgroundColor: '#E8262A',
        borderRadius: 24,
        paddingVertical: 16,
        alignItems: 'center'
    },

    botaoTexto: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: '700'
    },
})

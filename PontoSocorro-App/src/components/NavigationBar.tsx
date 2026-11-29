import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useAuth } from '@/contexts/AuthContext'

type Props = {
    resultadoCor?: string
    pagina?: 'inicio' | 'perfil'
}

const cores: Record<string, string> = {
    vermelho: '#E8262A',
    laranja: '#F2994A',
    amarelo: '#F2C94C',
    verde: '#71CBA4',
    azul: '#2F80ED',
}

export function NavigationBar({ resultadoCor, pagina }: Props) {
    const { usuario } = useAuth()
    const insets = useSafeAreaInsets()

    const fundo = resultadoCor
        ? cores[resultadoCor.toLowerCase()]
        : undefined

    const texto =
        fundo &&
        !['amarelo', 'verde'].includes(resultadoCor?.toLowerCase() ?? '')
            ? '#FFFFFF'
            : '#1B1B1B'

    if (!usuario) {
        return (
            <View
                style={[
                    styles.barraCadastro,
                    {
                        paddingBottom: Math.max(insets.bottom, 12) + 8,
                    },
                ]}
            >
                <TouchableOpacity
                    style={[
                        styles.botaoCadastro,
                        { backgroundColor: fundo || '#2F80ED' },
                    ]}
                    onPress={() => router.push('/cadastro')}
                    accessibilityRole="button"
                    accessibilityLabel="Cadastre-se"
                >
                    <Text
                        style={[
                            styles.textoCadastro,
                            { color: fundo ? texto : '#FFFFFF' },
                        ]}
                    >
                        Cadastre-se
                    </Text>
                </TouchableOpacity>
            </View>
        )
    }

    return (
        <View
            style={[
                styles.barra,
                styles.barraCentralizada,
                {
                    paddingBottom: Math.max(insets.bottom, 12) + 8,
                },
                fundo
                    ? {
                          backgroundColor: fundo,
                          borderTopColor: fundo,
                      }
                    : null,
            ]}
        >
            <TouchableOpacity
                style={styles.item}
                onPress={() => router.replace('/')}
                accessibilityRole="button"
                accessibilityLabel="Início"
            >
                <Ionicons
                    name={pagina === 'inicio' ? 'home' : 'home-outline'}
                    size={24}
                    color={texto}
                />
                <Text style={[styles.rotulo, { color: texto }]}>
                    Início
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.item}
                onPress={() =>
                    router.push({
                        pathname: '/perfil',
                        params: { resultadoCor },
                    })
                }
                accessibilityRole="button"
                accessibilityLabel="Perfil"
            >
                <Ionicons
                    name={pagina === 'perfil' ? 'person' : 'person-outline'}
                    size={24}
                    color={texto}
                />
                <Text style={[styles.rotulo, { color: texto }]}>
                    Perfil
                </Text>
            </TouchableOpacity>
        </View>
    )
}

const styles = StyleSheet.create({
    barra: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#E5E5E5',
        paddingTop: 12,
    },

    barraCentralizada: {
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
    },

    item: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
    },

    rotulo: {
        fontSize: 12,
        fontWeight: '600',
    },

    barraCadastro: {
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 20,
        paddingTop: 12,
    },

    botaoCadastro: {
        width: '100%',
        borderRadius: 25,
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },

    textoCadastro: {
        fontSize: 17,
        fontWeight: '700',
    },
})

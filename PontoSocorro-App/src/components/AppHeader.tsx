
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import {
    Image,
    StyleSheet,
    TouchableOpacity,
    View
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

type Props = { voltar?: boolean }

export function AppHeader({ voltar = false }: Props) {
    return (
        <SafeAreaView
            edges={['top']}
            style={styles.safeArea}
        >
            <View style={styles.header}>
                {voltar && (
                    <TouchableOpacity
                        style={styles.voltar}
                        onPress={() => router.back()}
                        accessibilityRole="button"
                        accessibilityLabel="Voltar"
                    >
                        <Ionicons
                            name="arrow-back"
                            size={26}
                            color="#17365D"
                        />
                    </TouchableOpacity>
                )}

                <Image
                    source={require('../../assets/images/LogoPontoSocorro.png')}
                    style={styles.logo}
                    resizeMode="contain"
                    accessibilityLabel="Ponto Socorro"
                />
            </View>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    safeArea: {
        backgroundColor: '#FFFFFF'
    },

    header: {
        backgroundColor: '#FFFFFF',
        paddingTop: 8,
        paddingBottom: 12,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative'
    },

    logo: {
    width: '100%',
    height: 190
},

    voltar: {
        position: 'absolute',
        top: 20,
        left: 18,
        zIndex: 1
    }
})

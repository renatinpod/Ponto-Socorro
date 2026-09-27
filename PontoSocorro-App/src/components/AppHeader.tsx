import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import { Image, Platform, StyleSheet, TouchableOpacity, View } from 'react-native'

type Props = { voltar?: boolean }

export function AppHeader({ voltar = false }: Props) {
    return (
        <View style={styles.header}>
            {voltar && (
                <TouchableOpacity style={styles.voltar} onPress={() => router.back()}
                    accessibilityRole="button" accessibilityLabel="Voltar">
                    <Ionicons name="arrow-back" size={26} color="#17365D" />
                </TouchableOpacity>
            )}
            <Image source={require('../../assets/images/LogoPontoSocorro.png')}
                style={styles.logo} resizeMode="contain" accessibilityLabel="Ponto Socorro" />
        </View>
    )
}

const styles = StyleSheet.create({
    header: {
        backgroundColor: '#FFFFFF',
        paddingTop: Platform.OS === 'ios' ? 48 : 32,
        paddingBottom: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logo: { width: 250, height: 105 },
    voltar: { position: 'absolute', top: Platform.OS === 'ios' ? 74 : 58, left: 18, zIndex: 1 },
})

import { View, Text, StyleSheet } from 'react-native'

export default function Ubs() {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>Tela de UBS (em construção)</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    text: { fontSize: 16, color: '#333' }
})
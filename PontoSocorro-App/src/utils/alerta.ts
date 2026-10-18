import { Alert, Platform } from 'react-native'

export function mostrarAlerta(titulo: string, mensagem: string) {
    if (Platform.OS === 'web') {
        window.alert(`${titulo}\n\n${mensagem}`)
    } else {
        Alert.alert(titulo, mensagem)
    }
}

export function confirmar(titulo: string, mensagem: string, textoConfirmar = 'Confirmar'): Promise<boolean> {
    if (Platform.OS === 'web') {
        return Promise.resolve(window.confirm(`${titulo}\n\n${mensagem}`))
    }
    return new Promise((resolve) => {
        Alert.alert(
            titulo,
            mensagem,
            [
                { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
                { text: textoConfirmar, style: 'destructive', onPress: () => resolve(true) },
            ],
            { cancelable: true, onDismiss: () => resolve(false) }
        )
    })
}
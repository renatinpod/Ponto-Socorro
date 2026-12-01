
import { StyleSheet, View } from 'react-native'
import { WebView } from 'react-native-webview'
import { Coordenadas } from '@/utils/localizacao'

type Regiao = Coordenadas & {
    latitudeDelta: number
    longitudeDelta: number
}

type Props = {
    destino: Coordenadas
    origem: Coordenadas | null
    rota: Coordenadas[] | null
    regiao: Regiao
    nome: string
}

export function UnidadeMapa({ destino, nome }: Props) {
    const margem = 0.008

    const bbox = [
        destino.longitude - margem,
        destino.latitude - margem,
        destino.longitude + margem,
        destino.latitude + margem,
    ].join(',')

    const url =
        'https://www.openstreetmap.org/export/embed.html?' +
        `bbox=${encodeURIComponent(bbox)}` +
        `&layer=mapnik&marker=${destino.latitude}%2C${destino.longitude}`

    return (
        <View style={styles.container} pointerEvents="none">
            <WebView
                source={{ uri: url }}
                style={styles.mapa}
                accessibilityLabel={`Mapa de ${nome}`}
                scrollEnabled={false}
                javaScriptEnabled={true}
                domStorageEnabled={true}
                startInLoadingState={true}
            />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        height: 230,
        borderRadius: 12,
        overflow: 'hidden',
    },
    mapa: {
        flex: 1,
        backgroundColor: '#F2F2F2',
    },
})

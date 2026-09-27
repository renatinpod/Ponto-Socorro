import { Platform, StyleSheet } from 'react-native'
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps'
import { Coordenadas } from '@/utils/localizacao'

type Regiao = Coordenadas & { latitudeDelta: number; longitudeDelta: number }

type Props = {
    destino: Coordenadas
    origem: Coordenadas | null
    rota: Coordenadas[] | null
    regiao: Regiao
    nome: string
}

export function UnidadeMapa({ destino, origem, rota, regiao, nome }: Props) {
    return (
        <MapView pointerEvents="none" style={styles.mapa} region={regiao}
            provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
            scrollEnabled={false} zoomEnabled={false} rotateEnabled={false}>
            <Marker coordinate={destino} title={nome} />
            {origem && <Marker coordinate={origem} title="Origem" pinColor="#2F80ED" />}
            {rota?.length ? (
                <Polyline coordinates={rota} strokeColor="#2F80ED" strokeWidth={4} />
            ) : origem ? (
                <Polyline coordinates={[origem, destino]}
                    strokeColor="#2F80ED" strokeWidth={2} lineDashPattern={[6, 6]} />
            ) : null}
        </MapView>
    )
}

const styles = StyleSheet.create({ mapa: { height: 230, borderRadius: 12 } })

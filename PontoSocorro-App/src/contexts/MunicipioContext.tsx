import AsyncStorage from '@react-native-async-storage/async-storage'
import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react'

type Municipio = {
    id: number
    nome: string
    uf: string
}

type MunicipioContextType = {
    municipio: Municipio | null
    token: string | null
    carregando: boolean
    loginMunicipio: (token: string, municipio: Municipio) => Promise<void>
    logoutMunicipio: () => Promise<void>
}

const CHAVE_TOKEN = '@pontosocorro:municipio-token'
const CHAVE_MUNICIPIO = '@pontosocorro:municipio'

const MunicipioContext = createContext<MunicipioContextType | undefined>(undefined)

export function MunicipioProvider({ children }: { children: ReactNode }) {
    const [municipio, setMunicipio] = useState<Municipio | null>(null)
    const [token, setToken] = useState<string | null>(null)
    const [carregando, setCarregando] = useState(true)

    useEffect(() => {
        async function carregarSessao() {
            try {
                const tokenSalvo = await AsyncStorage.getItem(CHAVE_TOKEN)
                const municipioSalvo = await AsyncStorage.getItem(CHAVE_MUNICIPIO)

                if (tokenSalvo && municipioSalvo) {
                    setToken(tokenSalvo)
                    setMunicipio(JSON.parse(municipioSalvo))
                }
            } catch (error) {
                console.log('Erro ao carregar sessão do município:', error)
            } finally {
                setCarregando(false)
            }
        }
        carregarSessao()
    }, [])

    const loginMunicipio = useCallback(async (novoToken: string, novoMunicipio: Municipio) => {
        await AsyncStorage.setItem(CHAVE_TOKEN, novoToken)
        await AsyncStorage.setItem(CHAVE_MUNICIPIO, JSON.stringify(novoMunicipio))
        setToken(novoToken)
        setMunicipio(novoMunicipio)
    }, [])

    const logoutMunicipio = useCallback(async () => {
        await AsyncStorage.removeItem(CHAVE_TOKEN)
        await AsyncStorage.removeItem(CHAVE_MUNICIPIO)
        setToken(null)
        setMunicipio(null)
    }, [])

    return (
        <MunicipioContext.Provider value={{ municipio, token, carregando, loginMunicipio, logoutMunicipio }}>
            {children}
        </MunicipioContext.Provider>
    )
}

export function useMunicipio() {
    const context = useContext(MunicipioContext)
    if (!context) {
        throw new Error('useMunicipio deve ser usado dentro de um MunicipioProvider')
    }
    return context
}
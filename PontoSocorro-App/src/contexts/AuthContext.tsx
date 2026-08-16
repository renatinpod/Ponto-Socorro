import AsyncStorage from '@react-native-async-storage/async-storage'
import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

type Usuario = {
    carteiraDoSus: string
    nome: string
}

type AuthContextType = {
    usuario: Usuario | null
    token: string | null
    carregando: boolean
    login: (token: string, usuario: Usuario) => Promise<void>
    logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
    const [usuario, setUsuario] = useState<Usuario | null>(null)
    const [token, setToken] = useState<string | null>(null)
    const [carregando, setCarregando] = useState(true)

    useEffect(() => {
        async function carregarSessao() {
            try {
                const tokenSalvo = await AsyncStorage.getItem('@pontosocorro:token')
                const usuarioSalvo = await AsyncStorage.getItem('@pontosocorro:usuario')

                if (tokenSalvo && usuarioSalvo) {
                    setToken(tokenSalvo)
                    setUsuario(JSON.parse(usuarioSalvo))
                }
            } catch (error) {
                console.log('Erro ao carregar sessão:', error)
            } finally {
                setCarregando(false)
            }
        }
        carregarSessao()
    }, [])

    async function login(novoToken: string, novoUsuario: Usuario) {
        await AsyncStorage.setItem('@pontosocorro:token', novoToken)
        await AsyncStorage.setItem('@pontosocorro:usuario', JSON.stringify(novoUsuario))
        setToken(novoToken)
        setUsuario(novoUsuario)
    }

    async function logout() {
        await AsyncStorage.removeItem('@pontosocorro:token')
        await AsyncStorage.removeItem('@pontosocorro:usuario')
        setToken(null)
        setUsuario(null)
    }

    return (
        <AuthContext.Provider value={{ usuario, token, carregando, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth deve ser usado dentro de um AuthProvider')
    }
    return context
}
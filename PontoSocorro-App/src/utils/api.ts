import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'

const api = axios.create({
  // Defina a URL alcançável pelo celular antes de iniciar o Expo ou gerar o APK.
  baseURL: process.env.EXPO_PUBLIC_API_URL || 'https://api.pontosocorro.linceonline.com.br',
})

api.interceptors.request.use(async (config) => {
  const rotaDoMunicipio = config.url?.startsWith('/api/municipio')
  const chave = rotaDoMunicipio ? '@pontosocorro:municipio-token' : '@pontosocorro:token'
  const token = await AsyncStorage.getItem(chave)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api
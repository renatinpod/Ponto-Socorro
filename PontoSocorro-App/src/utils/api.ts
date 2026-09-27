import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'

const api = axios.create({
  // Defina a URL alcançável pelo celular antes de iniciar o Expo ou gerar o APK.
  baseURL: process.env.EXPO_PUBLIC_API_URL || 'https://api.pontosocorro.linceonline.com.br',
})

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('@pontosocorro:token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api

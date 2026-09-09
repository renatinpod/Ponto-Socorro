import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'

const api = axios.create({
  baseURL: 'http://192.168.1.69:3000' //mudem para seu proprio ip, da um ipconfig para ver
})

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('@pontosocorro:token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api
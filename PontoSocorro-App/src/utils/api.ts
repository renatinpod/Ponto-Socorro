import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'

const api = axios.create({
  baseURL: 'http://200.18.140.132:3000' //mudem para seu proprio ip, da um ipconfig para ver
})

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('@pontosocorro:token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api
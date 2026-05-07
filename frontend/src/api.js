import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const instance = axios.create({ baseURL: BASE })

instance.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

instance.interceptors.response.use(
  res => res,
  err => {
    const status = err.response?.status
    const data = err.response?.data
    // Auto-logout on 401
    if (status === 401) {
      localStorage.removeItem('token')
      try { window.location.href = '/login' } catch(e){}
    }
    const message = data?.message || (data?.errors && data.errors[0]?.msg) || err.message || 'Request failed'
    return Promise.reject({ message, status, data })
  }
)

export default instance

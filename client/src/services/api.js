import axios from 'axios'
import { supabase } from './supabase'
import toast from 'react-hot-toast'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor: attach Supabase JWT
api.interceptors.request.use(
  async (config) => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (session?.access_token) {
        config.headers.Authorization = `Bearer ${session.access_token}`
      }
    } catch (err) {
      console.error('Failed to get session for API request:', err)
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor: handle errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { response } = error

    if (!response) {
      // Network error
      toast.error('Network error. Please check your connection.')
      return Promise.reject(error)
    }

    if (response.status === 401) {
      // Unauthorized - sign out
      await supabase.auth.signOut()
      window.location.href = '/login'
      return Promise.reject(error)
    }

    if (response.status === 403) {
      toast.error('You do not have permission to perform this action.')
      return Promise.reject(error)
    }

    if (response.status === 404) {
      return Promise.reject(error)
    }

    if (response.status >= 500) {
      toast.error('Server error. Please try again later.')
      return Promise.reject(error)
    }

    return Promise.reject(error)
  }
)

export default api

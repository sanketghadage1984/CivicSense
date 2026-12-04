import api from './api'

export const userService = {
  async syncUser() {
    const res = await api.post('/auth/sync')
    return res.data?.data ?? res.data
  },

  async getProfile() {
    const res = await api.get('/auth/me')
    return res.data?.data ?? res.data
  },

  async updateProfile(data) {
    const res = await api.put('/auth/profile', data)
    return res.data?.data ?? res.data
  },

  async getMyStats() {
    const res = await api.get('/complaints/my/dashboard')
    return res.data?.data ?? res.data
  },
}

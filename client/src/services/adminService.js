import api from './api'
import { buildQueryString } from '../utils/formatters'

export const adminService = {
  async getDashboard() {
    const res = await api.get('/admin/dashboard')
    return res.data
  },

  async getComplaints(params = {}) {
    const qs = buildQueryString(params)
    const res = await api.get(`/admin/complaints${qs ? `?${qs}` : ''}`)
    return res.data
  },

  async getComplaint(id) {
    const res = await api.get(`/admin/complaints/${id}`)
    return res.data
  },

  async updateComplaintStatus(id, formDataOrJson) {
    const isFormData = formDataOrJson instanceof FormData
    const res = await api.put(
      `/admin/complaints/${id}/status`,
      formDataOrJson,
      isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {}
    )
    return res.data
  },

  async getUsers(params = {}) {
    const qs = buildQueryString(params)
    const res = await api.get(`/admin/users${qs ? `?${qs}` : ''}`)
    return res.data
  },

  async getUser(id) {
    const res = await api.get(`/admin/users/${id}`)
    return res.data
  },

  async getAnalytics(months = 6) {
    const res = await api.get(`/admin/analytics?months=${months}`)
    return res.data
  },
}

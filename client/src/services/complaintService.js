import api from './api'
import { buildQueryString } from '../utils/formatters'

export const complaintService = {
  // Public
  async getPublicComplaints(params = {}) {
    const qs = buildQueryString(params)
    const res = await api.get(`/complaints${qs ? `?${qs}` : ''}`)
    return res.data
  },

  async getPublicComplaint(id) {
    const res = await api.get(`/complaints/${id}`)
    return res.data
  },

  async getStats() {
    const res = await api.get('/complaints/stats')
    return res.data
  },

  async getLatest(limit = 6) {
    const res = await api.get(`/complaints/latest?limit=${limit}`)
    return res.data
  },

  // Citizen
  async getMyComplaints(params = {}) {
    const qs = buildQueryString(params)
    const res = await api.get(`/complaints/my${qs ? `?${qs}` : ''}`)
    return res.data
  },

  async getMyComplaint(id) {
    const res = await api.get(`/complaints/${id}`)
    return res.data
  },

  async createComplaint(formData) {
    const res = await api.post('/complaints', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  async supportComplaint(id) {
    const res = await api.post(`/complaints/${id}/support`)
    return res.data
  },

  async checkSimilar(lat, lng, category, title = '') {
    const res = await api.get(
      `/complaints/check-similar?lat=${lat}&lng=${lng}&category=${encodeURIComponent(
        category || ''
      )}&title=${encodeURIComponent(title || '')}`
    )
    return res.data
  },

  async getMyCitizenDashboard() {
    const res = await api.get('/complaints/my/dashboard')
    return res.data
  },

  async updateComplaint(id, formData) {
    const res = await api.put(`/complaints/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  async deleteComplaint(id) {
    const res = await api.delete(`/complaints/${id}`)
    return res.data
  },
}

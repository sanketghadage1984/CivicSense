import { useState, useEffect, useCallback } from 'react'
import { complaintService } from '../services/complaintService'

export function useComplaints(initialParams = {}) {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  })
  const [params, setParams] = useState(initialParams)

  const fetchComplaints = useCallback(
    async (fetchParams = params) => {
      setLoading(true)
      setError(null)
      try {
        const data = await complaintService.getPublicComplaints(fetchParams)
        setComplaints(data.complaints || data.data || [])
        if (data.pagination) {
          setPagination(data.pagination)
        }
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load complaints')
      } finally {
        setLoading(false)
      }
    },
    [params]
  )

  useEffect(() => {
    fetchComplaints(params)
  }, [params])

  const updateParams = useCallback((newParams) => {
    setParams((prev) => ({ ...prev, ...newParams, page: 1 }))
  }, [])

  const setPage = useCallback((page) => {
    setParams((prev) => ({ ...prev, page }))
  }, [])

  const refresh = useCallback(() => fetchComplaints(params), [fetchComplaints, params])

  return {
    complaints,
    loading,
    error,
    pagination,
    params,
    updateParams,
    setPage,
    refresh,
  }
}

export function useMyComplaints(initialParams = {}) {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  })
  const [params, setParams] = useState(initialParams)

  const fetchComplaints = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await complaintService.getMyComplaints(params)
      setComplaints(data.complaints || data.data || [])
      if (data.pagination) setPagination(data.pagination)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load your complaints')
    } finally {
      setLoading(false)
    }
  }, [params])

  useEffect(() => {
    fetchComplaints()
  }, [fetchComplaints])

  const updateParams = useCallback((newParams) => {
    setParams((prev) => ({ ...prev, ...newParams, page: 1 }))
  }, [])

  const setPage = useCallback((page) => {
    setParams((prev) => ({ ...prev, page }))
  }, [])

  return {
    complaints,
    loading,
    error,
    pagination,
    params,
    updateParams,
    setPage,
    refresh: fetchComplaints,
  }
}

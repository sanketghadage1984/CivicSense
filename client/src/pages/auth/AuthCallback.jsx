import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Spinner from '../../components/ui/Spinner'

export default function AuthCallback() {
  const { syncMongoUser } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    async function handleAuth() {
      try {
        const user = await syncMongoUser()
        if (user?.role === 'admin') {
          navigate('/admin', { replace: true })
        } else {
          navigate('/dashboard', { replace: true })
        }
      } catch (err) {
        console.error('Auth callback sync failed:', err)
        navigate('/login', { replace: true })
      }
    }
    handleAuth()
  }, [syncMongoUser, navigate])

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <Spinner size="lg" message="Completing authentication and initializing civic dashboard..." />
    </div>
  )
}


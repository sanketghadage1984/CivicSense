import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import { notificationService } from '../services/notificationService'
import { useAuth } from './AuthContext'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const [unreadCount, setUnreadCount] = useState(0)
  const { user } = useAuth()
  const intervalRef = useRef(null)

  const refreshCount = useCallback(async () => {
    if (!user) return
    try {
      const data = await notificationService.getUnreadCount()
      setUnreadCount(data.count ?? 0)
    } catch (err) {
      // Silently fail for polling
    }
  }, [user])

  useEffect(() => {
    if (!user) {
      setUnreadCount(0)
      return
    }

    // Initial fetch
    refreshCount()

    // Poll every 30 seconds
    intervalRef.current = setInterval(refreshCount, 30000)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [user, refreshCount])

  const value = {
    unreadCount,
    refreshCount,
    setUnreadCount,
  }

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider')
  }
  return context
}

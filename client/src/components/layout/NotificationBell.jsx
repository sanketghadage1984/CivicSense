import React from 'react'
import { Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { useNotifications } from '../../context/NotificationContext'

export default function NotificationBell({ className = '' }) {
  const { unreadCount } = useNotifications()

  return (
    <Link
      to="/dashboard/notifications"
      className={`relative p-2 rounded-lg text-slate-600 hover:text-navy-700 hover:bg-slate-100 transition-colors ${className}`}
      title="Notifications"
    >
      <Bell className="w-5 h-5" />
      {unreadCount > 0 && (
        <span className="absolute top-1 right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[11px] font-bold text-white bg-red-500 rounded-full animate-pulse">
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </Link>
  )
}


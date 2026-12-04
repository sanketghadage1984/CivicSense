import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, CheckCheck, Clock, ExternalLink, Inbox } from 'lucide-react'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { notificationService } from '../../services/notificationService'
import { useNotifications } from '../../context/NotificationContext'
import { formatRelativeTime } from '../../utils/formatters'
import toast from 'react-hot-toast'

export default function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const { refreshCount } = useNotifications()

  const loadNotifications = async () => {
    try {
      setLoading(true)
      const res = await notificationService.getNotifications()
      setNotifications(res.data || [])
    } catch (err) {
      console.error('Failed to load notifications:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNotifications()
  }, [])

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id)
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      )
      refreshCount()
    } catch (err) {
      console.error(err)
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead()
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
      refreshCount()
      toast.success('All notifications marked as read')
    } catch (err) {
      toast.error('Failed to mark all as read')
    }
  }

  const unreadExist = notifications.some((n) => !n.isRead)

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 flex items-center gap-2">
            <Bell className="w-7 h-7 text-teal-600" />
            Citizen Notifications
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time updates regarding status changes and municipal remarks on your complaints.
          </p>
        </div>

        {unreadExist && (
          <Button
            variant="outline"
            size="sm"
            icon={CheckCheck}
            onClick={handleMarkAllRead}
          >
            Mark All Read
          </Button>
        )}
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" message="Loading notifications..." />
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No notifications"
          description="You are all caught up! You'll receive alerts whenever there is progress on your grievances."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => (
            <div
              key={item._id}
              onClick={() => !item.isRead && handleMarkAsRead(item._id)}
              className={`p-4 sm:p-5 rounded-2xl border transition-all flex items-start gap-4 ${
                !item.isRead
                  ? 'bg-teal-50/40 border-teal-200 shadow-xs'
                  : 'bg-white border-slate-200/80 hover:bg-slate-50'
              }`}
            >
              <div
                className={`w-3 h-3 rounded-full mt-1.5 shrink-0 ${
                  !item.isRead ? 'bg-teal-600 animate-pulse' : 'bg-slate-300'
                }`}
              />

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-bold text-slate-900 text-sm">{item.title}</h4>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1 shrink-0">
                    <Clock className="w-3 h-3" />
                    <span>{formatRelativeTime(item.createdAt)}</span>
                  </span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{item.message}</p>

                {item.complaintId && (
                  <div className="pt-2">
                    <Link
                      to={`/dashboard/complaints/${item.complaintId}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800 underline"
                    >
                      <span>View Grievance Details</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}


import React from 'react'
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react'
import toast from 'react-hot-toast'

export function showToast(message, type = 'default') {
  switch (type) {
    case 'success':
      toast.success(message)
      break
    case 'error':
      toast.error(message)
      break
    case 'loading':
      return toast.loading(message)
    default:
      toast(message)
  }
}

export function dismissToast(id) {
  toast.dismiss(id)
}

export default function Toast({ message, type = 'info', onClose }) {
  const icons = {
    success: <CheckCircle size={16} className="text-emerald-400" />,
    error: <XCircle size={16} className="text-red-400" />,
    warning: <AlertCircle size={16} className="text-amber-400" />,
    info: <Info size={16} className="text-blue-400" />,
  }

  const borders = {
    success: 'border-l-emerald-500',
    error: 'border-l-red-500',
    warning: 'border-l-amber-500',
    info: 'border-l-blue-500',
  }

  return (
    <div
      className={`flex items-start gap-3 bg-white border border-slate-200 border-l-4 rounded-xl shadow-lg p-4 max-w-sm ${borders[type] || borders.info}`}
    >
      <span className="mt-0.5 flex-shrink-0">{icons[type]}</span>
      <p className="text-sm text-slate-700 flex-1">{message}</p>
      {onClose && (
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
          <X size={14} />
        </button>
      )}
    </div>
  )
}

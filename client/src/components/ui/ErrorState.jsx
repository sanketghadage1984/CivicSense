import React from 'react'
import { AlertTriangle, RefreshCw, WifiOff, ServerCrash } from 'lucide-react'
import Button from './Button'

export default function ErrorState({
  title = 'Something went wrong',
  description = 'An unexpected error occurred. Please try again.',
  onRetry,
  type = 'generic',
  className = '',
}) {
  const icons = {
    generic: AlertTriangle,
    network: WifiOff,
    server: ServerCrash,
    notFound: AlertTriangle,
  }

  const Icon = icons[type] || AlertTriangle

  return (
    <div className={`flex flex-col items-center justify-center py-16 px-4 text-center ${className}`}>
      <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mb-4">
        <Icon size={28} className="text-red-400" />
      </div>
      <h3 className="text-base font-semibold text-slate-700 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm mb-6">{description}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry} size="sm" icon={RefreshCw}>
          Try Again
        </Button>
      )}
    </div>
  )
}

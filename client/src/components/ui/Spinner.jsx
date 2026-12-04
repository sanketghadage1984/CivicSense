import React from 'react'
import clsx from 'clsx'

export default function Spinner({ size = 'md', className = '', color = 'teal' }) {
  const sizes = {
    xs: 'h-4 w-4 border-[2px]',
    sm: 'h-6 w-6 border-[2px]',
    md: 'h-8 w-8 border-[3px]',
    lg: 'h-12 w-12 border-[3px]',
    xl: 'h-16 w-16 border-4',
  }

  const colors = {
    teal: 'border-teal-600/20 border-t-teal-600',
    navy: 'border-navy-700/20 border-t-navy-700',
    white: 'border-white/20 border-t-white',
    slate: 'border-slate-300 border-t-slate-600',
  }

  return (
    <div
      className={clsx(
        'animate-spin rounded-full',
        sizes[size],
        colors[color],
        className
      )}
    />
  )
}

export function PageSpinner({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
      <Spinner size="lg" />
      <p className="text-sm text-slate-500 font-medium">{message}</p>
    </div>
  )
}

export function FullPageSpinner() {
  return (
    <div className="fixed inset-0 bg-white flex items-center justify-center z-50">
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-navy-700 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">CS</span>
          </div>
          <span className="text-xl font-bold text-navy-700">CivicSense</span>
        </div>
        <Spinner size="lg" color="navy" />
        <p className="text-sm text-slate-400">Loading your experience...</p>
      </div>
    </div>
  )
}

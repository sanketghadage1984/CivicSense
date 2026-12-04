import React from 'react'
import clsx from 'clsx'
import { STATUS_COLORS, PRIORITY_COLORS, CATEGORY_COLORS } from '../../utils/constants'

export default function Badge({
  children,
  status,
  priority,
  category,
  variant = 'default',
  size = 'sm',
  dot = false,
  className = '',
}) {
  if (status) {
    return <StatusBadge status={status} size={size} className={className} />
  }

  if (priority) {
    return <PriorityBadge priority={priority} size={size} className={className} />
  }

  if (category) {
    return <CategoryBadge category={category} size={size} className={className} />
  }

  const variants = {
    default: 'bg-slate-100 text-slate-800',
    primary: 'bg-navy-100 text-navy-800',
    success: 'bg-emerald-100 text-emerald-800',
    warning: 'bg-amber-100 text-amber-800',
    danger: 'bg-red-100 text-red-800',
    info: 'bg-blue-100 text-blue-800',
    purple: 'bg-purple-100 text-purple-800',
  }

  const sizes = {
    xs: 'px-2 py-0.5 text-xs',
    sm: 'px-2.5 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
  }

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full font-semibold',
        variants[variant] || variants.default,
        sizes[size],
        className
      )}
    >
      {dot && (
        <span className={clsx('w-1.5 h-1.5 rounded-full', getDotColor(variant))} />
      )}
      {children}
    </span>
  )
}

function getDotColor(variant) {
  const map = {
    default: 'bg-slate-500',
    primary: 'bg-navy-600',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-red-500',
    info: 'bg-blue-500',
    purple: 'bg-purple-500',
  }
  return map[variant] || 'bg-slate-500'
}

export function StatusBadge({ status, size = 'sm', className = '' }) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS['Pending']
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full font-semibold',
        colors.bg,
        colors.text,
        size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm',
        className
      )}
    >
      <span className={clsx('w-1.5 h-1.5 rounded-full', colors.dot)} />
      {status}
    </span>
  )
}

export function PriorityBadge({ priority, size = 'sm', className = '' }) {
  const colors = PRIORITY_COLORS[priority] || PRIORITY_COLORS['Low']
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full font-semibold',
        colors.bg,
        colors.text,
        size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm',
        className
      )}
    >
      {priority}
    </span>
  )
}

export function CategoryBadge({ category, size = 'sm', className = '' }) {
  const colors = CATEGORY_COLORS[category] || CATEGORY_COLORS['Other']
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full font-semibold',
        colors.bg,
        colors.text,
        size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm',
        className
      )}
    >
      {category}
    </span>
  )
}

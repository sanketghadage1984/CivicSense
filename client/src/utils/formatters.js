import { format, formatDistanceToNow, parseISO, isValid } from 'date-fns'
import { STATUS_COLORS, PRIORITY_COLORS, CATEGORY_COLORS, CATEGORY_ICONS } from './constants'

export function formatDate(date, fmt = 'dd MMM yyyy') {
  if (!date) return '—'
  try {
    const d = typeof date === 'string' ? parseISO(date) : date
    if (!isValid(d)) return '—'
    return format(d, fmt)
  } catch {
    return '—'
  }
}

export function formatRelativeTime(date) {
  if (!date) return '—'
  try {
    const d = typeof date === 'string' ? parseISO(date) : date
    if (!isValid(d)) return '—'
    return formatDistanceToNow(d, { addSuffix: true })
  } catch {
    return '—'
  }
}

export function formatDateTime(date) {
  return formatDate(date, 'dd MMM yyyy, hh:mm a')
}

export function getStatusColors(status) {
  return STATUS_COLORS[status] || STATUS_COLORS['Pending']
}

export function getPriorityColors(priority) {
  return PRIORITY_COLORS[priority] || PRIORITY_COLORS['Low']
}

export function getCategoryColors(category) {
  return CATEGORY_COLORS[category] || CATEGORY_COLORS['Other']
}

export function getCategoryIcon(category) {
  return CATEGORY_ICONS[category] || 'HelpCircle'
}

export function formatNumber(num) {
  if (num === null || num === undefined) return '0'
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
  return num.toString()
}

export function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

export function truncateText(text, maxLength = 100) {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return `${text.substring(0, maxLength)}...`
}

export function generateComplaintId(id) {
  if (!id) return 'CS-00000'
  return `CS-${id.toString().padStart(5, '0')}`
}

export function getInitials(name) {
  if (!name) return '?'
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2)
}

export function capitalizeFirst(str) {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

export function buildQueryString(params) {
  const qs = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (Array.isArray(value)) {
        value.forEach((v) => qs.append(key, v))
      } else {
        qs.set(key, value)
      }
    }
  })
  return qs.toString()
}

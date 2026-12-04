export const CATEGORIES = [
  'Garbage & Sanitation',
  'Roads & Potholes',
  'Water Supply',
  'Drainage & Sewage',
  'Electricity',
  'Street Lighting',
  'Parks & Recreation',
  'Noise Pollution',
  'Other',
]

export const DEPARTMENTS = [
  'Sanitation',
  'Roads & Infrastructure',
  'Water Supply',
  'Drainage',
  'Electricity',
  'General Administration',
]

export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical']

export const STATUSES = [
  'Pending',
  'In Progress',
  'Under Review',
  'Resolved',
  'Rejected',
  'Closed',
]

export const CATEGORY_ICONS = {
  'Garbage & Sanitation': 'Trash2',
  'Roads & Potholes': 'Construction',
  'Water Supply': 'Droplets',
  'Drainage & Sewage': 'Waves',
  Electricity: 'Zap',
  'Street Lighting': 'Lamp',
  'Parks & Recreation': 'Trees',
  'Noise Pollution': 'Volume2',
  Other: 'HelpCircle',
}

export const CATEGORY_COLORS = {
  'Garbage & Sanitation': { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-400', hex: '#16a34a' },
  'Roads & Potholes': { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-400', hex: '#ea580c' },
  'Water Supply': { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-400', hex: '#2563eb' },
  'Drainage & Sewage': { bg: 'bg-cyan-100', text: 'text-cyan-800', border: 'border-cyan-400', hex: '#0891b2' },
  Electricity: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-400', hex: '#ca8a04' },
  'Street Lighting': { bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-400', hex: '#d97706' },
  'Parks & Recreation': { bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-400', hex: '#059669' },
  'Noise Pollution': { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-400', hex: '#7c3aed' },
  Other: { bg: 'bg-slate-100', text: 'text-slate-800', border: 'border-slate-400', hex: '#64748b' },
}

export const STATUS_COLORS = {
  Pending: {
    bg: 'bg-amber-100',
    text: 'text-amber-800',
    dot: 'bg-amber-500',
    border: 'border-amber-300',
    hex: '#f59e0b',
  },
  'In Progress': {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    dot: 'bg-blue-500',
    border: 'border-blue-300',
    hex: '#3b82f6',
  },
  'Under Review': {
    bg: 'bg-purple-100',
    text: 'text-purple-800',
    dot: 'bg-purple-500',
    border: 'border-purple-300',
    hex: '#8b5cf6',
  },
  Resolved: {
    bg: 'bg-emerald-100',
    text: 'text-emerald-800',
    dot: 'bg-emerald-500',
    border: 'border-emerald-300',
    hex: '#10b981',
  },
  Rejected: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    dot: 'bg-red-500',
    border: 'border-red-300',
    hex: '#ef4444',
  },
  Closed: {
    bg: 'bg-slate-100',
    text: 'text-slate-800',
    dot: 'bg-slate-500',
    border: 'border-slate-300',
    hex: '#64748b',
  },
}

export const PRIORITY_COLORS = {
  Low: { bg: 'bg-green-100', text: 'text-green-800', dot: 'bg-green-500', hex: '#16a34a' },
  Medium: { bg: 'bg-yellow-100', text: 'text-yellow-800', dot: 'bg-yellow-500', hex: '#ca8a04' },
  High: { bg: 'bg-orange-100', text: 'text-orange-800', dot: 'bg-orange-500', hex: '#ea580c' },
  Critical: { bg: 'bg-red-100', text: 'text-red-800', dot: 'bg-red-500', hex: '#dc2626' },
}

export const ITEMS_PER_PAGE = 10

export const MAP_CENTER = [20.5937, 78.9629] // India center

export const DEFAULT_ZOOM = 13

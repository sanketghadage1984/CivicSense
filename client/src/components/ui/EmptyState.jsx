import React from 'react'
import { FileSearch, Inbox, AlertCircle } from 'lucide-react'
import Button from './Button'

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = 'No data to display at the moment.',
  action,
  actionLabel,
  className = '',
}) {
  return (
    <div className={`flex flex-col items-center justify-center py-16 px-4 text-center ${className}`}>
      <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
        <Icon size={28} className="text-slate-400" />
      </div>
      <h3 className="text-base font-semibold text-slate-700 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm mb-6">{description}</p>
      {action && actionLabel && (
        <Button variant="secondary" onClick={action} size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

export function SearchEmptyState({ query, onClear }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
        <FileSearch size={28} className="text-slate-400" />
      </div>
      <h3 className="text-base font-semibold text-slate-700 mb-2">No results found</h3>
      <p className="text-sm text-slate-500 max-w-sm mb-6">
        We couldn&apos;t find anything matching <strong>&quot;{query}&quot;</strong>. Try adjusting your search or filters.
      </p>
      {onClear && (
        <Button variant="outline" onClick={onClear} size="sm">
          Clear Search
        </Button>
      )}
    </div>
  )
}

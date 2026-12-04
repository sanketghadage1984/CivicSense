import React from 'react'
import { CheckCircle2, Clock, AlertCircle, XCircle, ArrowRightCircle } from 'lucide-react'
import Badge from '../ui/Badge'
import { formatDateTime } from '../../utils/formatters'

export default function ComplaintStatus({ status, history = [] }) {
  const getIcon = (st) => {
    switch (st) {
      case 'Resolved':
        return <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
      case 'In Progress':
        return <ArrowRightCircle className="w-5 h-5 text-blue-500 shrink-0" />
      case 'Under Review':
        return <Clock className="w-5 h-5 text-purple-500 shrink-0" />
      case 'Rejected':
        return <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
      default:
        return <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
          Resolution Timeline
        </h4>
        <Badge status={status} />
      </div>

      {history && history.length > 0 ? (
        <ol className="relative border-l-2 border-slate-200 ml-3 space-y-6">
          {history.map((step, idx) => (
            <li key={idx} className="mb-6 ml-6 relative">
              <span className="absolute -left-[31px] top-0 flex items-center justify-center w-6 h-6 bg-white rounded-full ring-4 ring-slate-100">
                {getIcon(step.status)}
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-sm text-slate-900">{step.status}</span>
                <span className="text-xs text-slate-400">
                  {formatDateTime(step.timestamp)}
                </span>
              </div>
              {step.remark && (
                <p className="mt-1 text-sm text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200/60 leading-relaxed">
                  {step.remark}
                </p>
              )}
              {step.updatedBy && (
                <p className="text-[11px] text-slate-400 mt-1">
                  Updated by: <span className="font-semibold text-slate-600">{step.updatedBy.name || 'Official Staff'}</span>
                </p>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-xs text-slate-500 italic">No timeline entries recorded yet.</p>
      )}
    </div>
  )
}


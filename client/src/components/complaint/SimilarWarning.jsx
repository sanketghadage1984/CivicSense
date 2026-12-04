import React from 'react'
import { AlertTriangle, ExternalLink, ThumbsUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import Badge from '../ui/Badge'

export default function SimilarWarning({ similarComplaints = [], onProceed }) {
  if (!similarComplaints || similarComplaints.length === 0) return null

  return (
    <div className="rounded-2xl border-2 border-amber-400 bg-amber-50/60 p-5 space-y-4">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div>
          <h4 className="font-bold text-amber-900 text-base">
            Similar Issues Already Reported Nearby
          </h4>
          <p className="text-sm text-amber-800 leading-relaxed mt-0.5">
            We found {similarComplaints.length} existing civic complaint{similarComplaints.length > 1 ? 's' : ''} reported close to your location in this category. You can support an existing report to amplify its priority, or proceed to submit your new report.
          </p>
        </div>
      </div>

      <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
        {similarComplaints.map((item) => (
          <div
            key={item._id}
            className="flex items-center justify-between p-3 rounded-xl bg-white border border-amber-200/80 shadow-xs"
          >
            <div className="min-w-0 flex-1 mr-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono font-semibold text-slate-500">
                  {item.complaintId}
                </span>
                <Badge status={item.status} size="sm" />
                {item.distance !== undefined && (
                  <span className="text-[11px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                    ~{Math.round(item.distance)}m away
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-slate-900 truncate">{item.title}</p>
              <p className="text-xs text-slate-500 truncate">{item.locationName}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                to={`/explore/${item.complaintId || item._id}`}
                target="_blank"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 transition-colors"
              >
                <span>View</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-2 flex items-center justify-end">
        <button
          type="button"
          onClick={onProceed}
          className="text-xs font-semibold text-amber-900 underline hover:text-amber-950"
        >
          My issue is different — continue submission
        </button>
      </div>
    </div>
  )
}


import React from 'react'
import { Link } from 'react-router-dom'
import { MapPin, ThumbsUp, Calendar, ArrowRight, Image as ImageIcon } from 'lucide-react'
import Badge from '../ui/Badge'
import { formatDate, getCategoryColors } from '../../utils/formatters'

export default function ComplaintCard({ complaint, linkPrefix = '/explore' }) {
  if (!complaint) return null

  const id = complaint.complaintId || complaint._id
  const detailUrl = `${linkPrefix}/${id}`
  const catColor = getCategoryColors(complaint.category)

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 hover:border-teal-500/50 hover:shadow-lg hover:shadow-teal-900/5 transition-all duration-300 flex flex-col overflow-hidden relative">
      {/* Category Accent Stripe */}
      <div
        className="h-1.5 w-full shrink-0"
        style={{ backgroundColor: catColor.hex || '#0d9488' }}
      />

      <div className="p-5 flex-1 flex flex-col">
        {/* Top bar: Category & ID */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md"
            style={{
              backgroundColor: `${catColor.hex}15` || '#f1f5f9',
              color: catColor.hex || '#0f172a',
            }}
          >
            {complaint.category}
          </span>
          <span className="text-xs font-mono font-semibold text-slate-400">
            {complaint.complaintId || 'CS-LOCAL'}
          </span>
        </div>

        {/* Title */}
        <Link to={detailUrl} className="block group-hover:text-teal-700 transition-colors">
          <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-2 mb-2">
            {complaint.title}
          </h3>
        </Link>

        {/* Location & Date */}
        <div className="flex items-center gap-3 text-xs text-slate-500 mb-4 flex-wrap">
          <span className="flex items-center gap-1 max-w-[200px] truncate">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{complaint.locationName || 'Unknown Location'}</span>
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{formatDate(complaint.createdAt)}</span>
          </span>
        </div>

        {/* Image Thumbnail preview if available */}
        {complaint.images && complaint.images.length > 0 && (
          <div className="mb-4 relative rounded-xl overflow-hidden aspect-video bg-slate-100 border border-slate-200/60">
            <img
              src={complaint.images[0].url}
              alt={complaint.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
            {complaint.images.length > 1 && (
              <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-slate-950/70 text-white text-[11px] font-semibold flex items-center gap-1 backdrop-blur-xs">
                <ImageIcon className="w-3 h-3" />
                +{complaint.images.length - 1}
              </span>
            )}
          </div>
        )}

        {/* Footer: Status, Priority, Supports & CTA */}
        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge status={complaint.status} size="sm" />
            {complaint.priority && (
              <Badge priority={complaint.priority} size="sm" />
            )}
          </div>

          <div className="flex items-center gap-3">
            <span
              className="flex items-center gap-1 text-xs font-semibold text-slate-600"
              title={`${complaint.supportCount || 0} citizen endorsements`}
            >
              <ThumbsUp className="w-3.5 h-3.5 text-teal-600" />
              <span>{complaint.supportCount || 0}</span>
            </span>
            <Link
              to={detailUrl}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-teal-600 hover:text-white text-slate-600 transition-colors"
              title="View full report"
            >
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}


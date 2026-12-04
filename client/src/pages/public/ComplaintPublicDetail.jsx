import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  Calendar,
  ThumbsUp,
  Share2,
  Building2,
  CheckCircle2,
  AlertTriangle,
  User,
  Shield,
} from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import ErrorState from '../../components/ui/ErrorState'
import MiniMap from '../../components/maps/MiniMap'
import ImageGallery from '../../components/complaint/ImageGallery'
import ComplaintStatus from '../../components/complaint/ComplaintStatus'
import { complaintService } from '../../services/complaintService'
import { formatDate, formatDateTime } from '../../utils/formatters'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function ComplaintPublicDetail() {
  const { id } = useParams()
  const { user } = useAuth()

  const [complaint, setComplaint] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [supporting, setSupporting] = useState(false)

  useEffect(() => {
    async function loadComplaint() {
      try {
        setLoading(true)
        setError(null)
        const res = await complaintService.getPublicComplaint(id)
        if (res.data) {
          setComplaint(res.data)
        } else {
          setError('Complaint not found')
        }
      } catch (err) {
        console.error('Error fetching complaint:', err)
        setError(err.response?.data?.message || 'Failed to load complaint details')
      } finally {
        setLoading(false)
      }
    }

    loadComplaint()
  }, [id])

  const handleSupport = async () => {
    if (!user) {
      toast.error('Please sign in as a citizen to support this issue')
      return
    }

    try {
      setSupporting(true)
      const res = await complaintService.supportComplaint(complaint._id)
      if (res.data) {
        setComplaint((prev) => ({
          ...prev,
          supportCount: res.data.supportCount,
          isSupported: res.data.supported,
        }))
        toast.success(res.message || 'Support recorded!')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not support complaint')
    } finally {
      setSupporting(false)
    }
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: complaint.title,
        text: `Civic issue reported in ${complaint.locationName}: ${complaint.title}`,
        url: window.location.href,
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast.success('Complaint link copied to clipboard!')
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-20 px-4 flex justify-center">
        <Spinner size="lg" message="Loading grievance audit..." />
      </div>
    )
  }

  if (error || !complaint) {
    return (
      <div className="max-w-4xl mx-auto py-20 px-4">
        <ErrorState
          title="Grievance not found"
          message={error || 'The requested civic ticket could not be located in the municipal records.'}
          action={
            <Link to="/explore">
              <Button variant="outline" size="sm" icon={ArrowLeft}>
                Return to Explore
              </Button>
            </Link>
          }
        />
      </div>
    )
  }

  // Extract lat/lng
  const lat = complaint.latitude || complaint.location?.coordinates?.[1]
  const lng = complaint.longitude || complaint.location?.coordinates?.[0]

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Navigation header */}
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Explore</span>
        </Link>
        <button
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Share Issue</span>
        </button>
      </div>

      {/* Main card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        {/* Top bar */}
        <div className="p-6 sm:p-8 border-b border-slate-100 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md">
                {complaint.complaintId || 'CS-LOCAL'}
              </span>
              <Badge category={complaint.category} />
              <Badge status={complaint.status} />
              {complaint.priority && <Badge priority={complaint.priority} />}
            </div>

            {/* Support CTA */}
            <Button
              variant={complaint.isSupported ? 'secondary' : 'light'}
              size="sm"
              icon={ThumbsUp}
              loading={supporting}
              onClick={handleSupport}
            >
              <span>{complaint.isSupported ? 'Supported' : 'Support Issue'}</span>
              <span className="ml-1 px-1.5 py-0.5 rounded-md bg-black/10 text-xs font-bold">
                {complaint.supportCount || 0}
              </span>
            </Button>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-950 leading-tight">
            {complaint.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-2">
            <span className="flex items-center gap-1.5 font-medium text-slate-700">
              <MapPin className="w-4 h-4 text-teal-600" />
              <span>{complaint.locationName}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>Reported on {formatDateTime(complaint.createdAt)}</span>
            </span>
            {complaint.assignedDepartment && (
              <span className="flex items-center gap-1.5 font-medium text-navy-800 bg-navy-50 px-2.5 py-1 rounded-md">
                <Building2 className="w-3.5 h-3.5" />
                <span>Assigned to {complaint.assignedDepartment}</span>
              </span>
            )}
          </div>
        </div>

        {/* Content Body Grid */}
        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left 2 Cols: Description, Images, Resolution Proof */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Grievance Description
              </h3>
              <p className="text-sm sm:text-base text-slate-700 whitespace-pre-wrap leading-relaxed">
                {complaint.description}
              </p>
            </div>

            {/* Reported Images */}
            {complaint.images && complaint.images.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Citizen Uploaded Photos ({complaint.images.length})
                </h3>
                <ImageGallery images={complaint.images} title={complaint.title} />
              </div>
            )}

            {/* Resolution Images & Remarks if resolved */}
            {(complaint.resolutionImages?.length > 0 || complaint.adminRemarks) && (
              <div className="space-y-4 pt-6 border-t border-slate-100 bg-emerald-50/40 p-5 rounded-2xl border border-emerald-200/60">
                <div className="flex items-center gap-2 text-emerald-800">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-sm font-bold uppercase tracking-wider">
                    Official Municipal Resolution Proof
                  </h3>
                </div>

                {complaint.adminRemarks && (
                  <p className="text-sm text-slate-700 leading-relaxed bg-white p-3.5 rounded-xl border border-emerald-100 shadow-2xs">
                    <span className="font-semibold text-emerald-900 block mb-1">
                      Staff Remarks:
                    </span>
                    {complaint.adminRemarks}
                  </p>
                )}

                {complaint.resolutionImages && complaint.resolutionImages.length > 0 && (
                  <div>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                      After-Repair Proof Photos:
                    </span>
                    <ImageGallery
                      images={complaint.resolutionImages}
                      title="Resolution Evidence"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right 1 Col: Location Pin & Timeline */}
          <div className="space-y-6">
            {/* Mini Map */}
            {lat && lng && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Geotag Location
                </h3>
                <MiniMap lat={lat} lng={lng} height="220px" showRadius />
                <p className="text-[11px] text-slate-400 font-mono text-center">
                  Coordinates: {lat.toFixed(5)}, {lng.toFixed(5)}
                </p>
              </div>
            )}

            {/* Status Timeline */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/70">
              <ComplaintStatus
                status={complaint.status}
                history={complaint.statusHistory || []}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


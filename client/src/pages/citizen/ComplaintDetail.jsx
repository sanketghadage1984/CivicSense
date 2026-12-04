import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  Calendar,
  ThumbsUp,
  Building2,
  CheckCircle2,
  Trash2,
  Share2,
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

export default function ComplaintDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [complaint, setComplaint] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [supporting, setSupporting] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    async function loadComplaint() {
      try {
        setLoading(true)
        setError(null)
        const res = await complaintService.getMyComplaint(id)
        if (res.data) {
          setComplaint(res.data)
        } else {
          setError('Complaint not found')
        }
      } catch (err) {
        console.error('Error fetching complaint details:', err)
        setError(err.response?.data?.message || 'Failed to load complaint')
      } finally {
        setLoading(false)
      }
    }

    loadComplaint()
  }, [id])

  const handleSupport = async () => {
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

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to withdraw and delete this pending report?')) return

    try {
      setDeleting(true)
      await complaintService.deleteComplaint(complaint._id)
      toast.success('Complaint withdrawn successfully')
      navigate('/dashboard/my-reports')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete complaint')
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Spinner size="lg" message="Loading grievance detail..." />
      </div>
    )
  }

  if (error || !complaint) {
    return (
      <ErrorState
        title="Grievance not found"
        message={error || 'Could not locate this civic report in your history.'}
        action={
          <Link to="/dashboard/my-reports">
            <Button variant="outline" size="sm" icon={ArrowLeft}>
              Back to My Reports
            </Button>
          </Link>
        }
      />
    )
  }

  const lat = complaint.latitude || complaint.location?.coordinates?.[1]
  const lng = complaint.longitude || complaint.location?.coordinates?.[0]
  const isOwner = user?._id && (complaint.userId?._id === user._id || complaint.userId === user._id)
  const isPending = complaint.status === 'Pending'

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Navigation header */}
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/dashboard/my-reports"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Reports</span>
        </Link>

        {isOwner && isPending && (
          <Button
            variant="danger"
            size="sm"
            icon={Trash2}
            loading={deleting}
            onClick={handleDelete}
          >
            Withdraw Report
          </Button>
        )}
      </div>

      {/* Main Container */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        {/* Top Info Banner */}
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

        {/* Content Body */}
        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left 2 Cols */}
          <div className="lg:col-span-2 space-y-8">
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Detailed Grievance
              </h3>
              <p className="text-sm sm:text-base text-slate-700 whitespace-pre-wrap leading-relaxed">
                {complaint.description}
              </p>
            </div>

            {/* Images */}
            {complaint.images && complaint.images.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Attached Photos ({complaint.images.length})
                </h3>
                <ImageGallery images={complaint.images} title={complaint.title} />
              </div>
            )}

            {/* Official Resolution Proof */}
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

          {/* Right 1 Col: MiniMap + Status History Timeline */}
          <div className="space-y-6">
            {lat && lng && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  GPS Location
                </h3>
                <MiniMap lat={lat} lng={lng} height="200px" showRadius />
                <p className="text-[11px] text-slate-400 font-mono text-center">
                  Coords: {lat.toFixed(5)}, {lng.toFixed(5)}
                </p>
              </div>
            )}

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


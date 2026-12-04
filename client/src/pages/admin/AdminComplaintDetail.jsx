import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  Calendar,
  MapPin,
  CheckCircle2,
  UploadCloud,
  X,
  AlertTriangle,
  User,
  ShieldAlert,
} from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import ErrorState from '../../components/ui/ErrorState'
import MiniMap from '../../components/maps/MiniMap'
import ImageGallery from '../../components/complaint/ImageGallery'
import ComplaintStatus from '../../components/complaint/ComplaintStatus'
import { adminService } from '../../services/adminService'
import { STATUSES, DEPARTMENTS } from '../../utils/constants'
import { formatDate, formatDateTime } from '../../utils/formatters'
import toast from 'react-hot-toast'

export default function AdminComplaintDetail() {
  const { id } = useParams()

  const [complaint, setComplaint] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Status update form states
  const [status, setStatus] = useState('')
  const [assignedDepartment, setAssignedDepartment] = useState('')
  const [adminRemarks, setAdminRemarks] = useState('')
  const [resolutionFiles, setResolutionFiles] = useState([])
  const [resolutionPreviews, setResolutionPreviews] = useState([])
  const [updating, setUpdating] = useState(false)

  const loadComplaint = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await adminService.getComplaint(id)
      if (res.data) {
        setComplaint(res.data)
        setStatus(res.data.status || 'Pending')
        setAssignedDepartment(res.data.assignedDepartment || '')
        setAdminRemarks(res.data.adminRemarks || '')
      } else {
        setError('Complaint record not found')
      }
    } catch (err) {
      console.error('Failed to load admin complaint detail:', err)
      setError(err.response?.data?.message || 'Failed to load complaint')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadComplaint()
  }, [id])

  const handleResolutionFiles = (e) => {
    const files = Array.from(e.target.files || [])
    if (resolutionFiles.length + files.length > 3) {
      toast.error('Maximum 3 resolution proof images allowed')
      return
    }

    const newFiles = []
    const newPreviews = []

    for (const file of files) {
      if (!file.type.startsWith('image/')) continue
      newFiles.push(file)
      newPreviews.push(URL.createObjectURL(file))
    }

    setResolutionFiles((prev) => [...prev, ...newFiles])
    setResolutionPreviews((prev) => [...prev, ...newPreviews])
  }

  const removeResolutionFile = (idx) => {
    setResolutionFiles((prev) => prev.filter((_, i) => i !== idx))
    setResolutionPreviews((prev) => prev.filter((_, i) => i !== idx))
  }

  const handleUpdateStatus = async (e) => {
    e.preventDefault()

    try {
      setUpdating(true)
      const formData = new FormData()
      formData.append('status', status)
      formData.append('assignedDepartment', assignedDepartment)
      formData.append('adminRemarks', adminRemarks)

      resolutionFiles.forEach((f) => {
        formData.append('resolutionImages', f)
      })

      const res = await adminService.updateComplaintStatus(id, formData)
      toast.success(res.message || 'Complaint status updated and citizen notified')

      setResolutionFiles([])
      setResolutionPreviews([])
      await loadComplaint()
    } catch (err) {
      console.error('Status update failed:', err)
      toast.error(err.response?.data?.message || 'Failed to update complaint')
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Spinner size="lg" message="Loading municipal dossier..." />
      </div>
    )
  }

  if (error || !complaint) {
    return (
      <ErrorState
        title="Dossier not found"
        message={error || 'Could not locate this civic report in municipal database.'}
        action={
          <Link to="/admin/complaints">
            <Button variant="outline" size="sm" icon={ArrowLeft}>
              Back to Complaints
            </Button>
          </Link>
        }
      />
    )
  }

  const lat = complaint.latitude || complaint.location?.coordinates?.[1]
  const lng = complaint.longitude || complaint.location?.coordinates?.[0]

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/admin/complaints"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Complaint Roster</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Complaint Dossier */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-950 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-6 text-white">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-amber-400">
                  {complaint.complaintId}
                </span>
                <Badge category={complaint.category} />
                <Badge status={complaint.status} />
                {complaint.priority && <Badge priority={complaint.priority} />}
              </div>
            </div>

            <h1 className="text-2xl font-black text-white">{complaint.title}</h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5 text-slate-300">
                <MapPin className="w-4 h-4 text-amber-400" />
                <span>{complaint.locationName}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                <span>Filed {formatDateTime(complaint.createdAt)}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <User className="w-4 h-4" />
                <span>By: {complaint.userId?.name || 'Citizen'}</span>
              </span>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Citizen Statement
              </h3>
              <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
                {complaint.description}
              </p>
            </div>

            {/* Images */}
            {complaint.images && complaint.images.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-slate-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Incident Evidence Photos ({complaint.images.length})
                </h3>
                <ImageGallery images={complaint.images} title={complaint.title} />
              </div>
            )}

            {/* Map */}
            {lat && lng && (
              <div className="space-y-2 pt-4 border-t border-slate-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Location GPS Pinpoint
                </h3>
                <MiniMap lat={lat} lng={lng} height="220px" showRadius />
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Management Panel & Timeline */}
        <div className="space-y-6">
          {/* Action Console: Update Status, Department, Remarks */}
          <form
            onSubmit={handleUpdateStatus}
            className="bg-slate-950 rounded-3xl border border-slate-800 p-6 space-y-5 text-white"
          >
            <div className="pb-3 border-b border-slate-800 flex items-center gap-2 text-amber-400">
              <ShieldAlert className="w-5 h-5" />
              <h3 className="text-sm font-bold uppercase tracking-wider">
                Municipal Action Panel
              </h3>
            </div>

            {/* Status Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Complaint Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full py-2.5 px-3 rounded-xl border border-slate-800 bg-slate-900 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {/* Assigned Department */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Assigned Department
              </label>
              <select
                value={assignedDepartment}
                onChange={(e) => setAssignedDepartment(e.target.value)}
                className="w-full py-2.5 px-3 rounded-xl border border-slate-800 bg-slate-900 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="">-- Choose Department --</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {/* Staff Remarks */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Official Staff Remarks
              </label>
              <textarea
                rows={3}
                value={adminRemarks}
                onChange={(e) => setAdminRemarks(e.target.value)}
                placeholder="Log field crew actions, resolution notes, or rejection cause..."
                className="w-full p-3 rounded-xl border border-slate-800 bg-slate-900 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Resolution Images Upload (if marking resolved or adding proof) */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                Resolution Proof Photos ({resolutionFiles.length}/3)
              </label>

              <label className="flex flex-col items-center justify-center p-4 border border-dashed border-slate-800 hover:border-amber-500 rounded-xl bg-slate-900/60 cursor-pointer transition-colors text-center">
                <UploadCloud className="w-5 h-5 text-slate-400 mb-1" />
                <span className="text-xs font-semibold text-slate-300">Upload after-repair photos</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleResolutionFiles}
                  className="hidden"
                />
              </label>

              {resolutionPreviews.length > 0 && (
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {resolutionPreviews.map((src, i) => (
                    <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-slate-800 bg-slate-900">
                      <img src={src} alt="proof" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeResolutionFile(i)}
                        className="absolute top-1 right-1 p-1 bg-black/80 rounded-full text-white"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Button
              type="submit"
              variant="secondary"
              fullWidth
              size="md"
              loading={updating}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
            >
              Update Status & Dispatch Alert
            </Button>
          </form>

          {/* Timeline in right col */}
          <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800">
            <ComplaintStatus status={complaint.status} history={complaint.statusHistory || []} />
          </div>
        </div>
      </div>
    </div>
  )
}


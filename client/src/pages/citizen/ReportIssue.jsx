import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  PlusCircle,
  UploadCloud,
  X,
  AlertCircle,
  MapPin,
  CheckCircle2,
  Image as ImageIcon,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import LocationPicker from '../../components/maps/LocationPicker'
import SimilarWarning from '../../components/complaint/SimilarWarning'
import { complaintService } from '../../services/complaintService'
import { CATEGORIES, PRIORITIES, PRIORITY_COLORS } from '../../utils/constants'
import { useDebounce } from '../../hooks/useDebounce'
import toast from 'react-hot-toast'

export default function ReportIssue() {
  const navigate = useNavigate()

  // Form states
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [priority, setPriority] = useState('Medium')
  const [description, setDescription] = useState('')
  const [locationName, setLocationName] = useState('')
  const [coords, setCoords] = useState({ lat: 19.076, lng: 72.8777 }) // default Mumbai
  const [images, setImages] = useState([])
  const [previews, setPreviews] = useState([])

  // Similarity check
  const [similarComplaints, setSimilarComplaints] = useState([])
  const [dismissedWarning, setDismissedWarning] = useState(false)

  // Loading & submission
  const [loading, setLoading] = useState(false)

  const debouncedTitle = useDebounce(title, 500)

  // Trigger similarity check whenever lat/lng, category, or title changes
  useEffect(() => {
    async function checkNearby() {
      if (!coords.lat || !coords.lng || !category || dismissedWarning) return
      try {
        const res = await complaintService.checkSimilar(
          coords.lat,
          coords.lng,
          category,
          debouncedTitle
        )
        if (res.data && res.data.length > 0) {
          setSimilarComplaints(res.data)
        } else {
          setSimilarComplaints([])
        }
      } catch (err) {
        // Silent fail for duplicate suggestion
      }
    }

    checkNearby()
  }, [coords.lat, coords.lng, category, debouncedTitle, dismissedWarning])

  // Handle image files selection
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    if (images.length + files.length > 5) {
      toast.error('You can upload a maximum of 5 images per complaint')
      return
    }

    const validFiles = []
    const newPreviews = []

    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not an image file`)
        continue
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} exceeds the 5MB size limit`)
        continue
      }
      validFiles.push(file)
      newPreviews.push(URL.createObjectURL(file))
    }

    setImages((prev) => [...prev, ...validFiles])
    setPreviews((prev) => [...prev, ...newPreviews])
  }

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
    setPreviews((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!title.trim() || title.length < 5) {
      toast.error('Please enter a descriptive title (at least 5 characters)')
      return
    }
    if (!description.trim() || description.length < 10) {
      toast.error('Please provide more description details (at least 10 characters)')
      return
    }
    if (!locationName.trim()) {
      toast.error('Please specify a landmark or street address')
      return
    }
    if (!coords.lat || !coords.lng) {
      toast.error('Please select the location pin on the map')
      return
    }

    try {
      setLoading(true)

      const formData = new FormData()
      formData.append('title', title.trim())
      formData.append('description', description.trim())
      formData.append('category', category)
      formData.append('priority', priority)
      formData.append('locationName', locationName.trim())
      formData.append('latitude', coords.lat.toString())
      formData.append('longitude', coords.lng.toString())

      images.forEach((img) => {
        formData.append('images', img)
      })

      const res = await complaintService.createComplaint(formData)
      toast.success(res.message || 'Civic grievance successfully filed!')

      const complaintId = res.data?.complaintId || res.data?._id
      if (complaintId) {
        navigate(`/dashboard/complaints/${complaintId}`)
      } else {
        navigate('/dashboard/my-reports')
      }
    } catch (err) {
      console.error('Failed to submit complaint:', err)
      toast.error(
        err.response?.data?.message || 'Failed to submit report. Please verify inputs.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 flex items-center gap-2.5">
          <PlusCircle className="w-8 h-8 text-teal-600" />
          <span>Report a Civic Grievance</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Geotag urban breakdowns for immediate municipal triage and public transparency.
        </p>
      </div>

      {/* Duplicate Warning if found */}
      {similarComplaints.length > 0 && !dismissedWarning && (
        <SimilarWarning
          similarComplaints={similarComplaints}
          onProceed={() => setDismissedWarning(true)}
        />
      )}

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="space-y-8 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-2xs">
        {/* Section 1: Basic Information */}
        <div className="space-y-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            1. Issue Overview
          </h2>

          <Input
            label="Grievance Title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Hazardous deep pothole near Metro Pillar 140"
            helperText="Provide a clear, brief headline"
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Category Dropdown */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Department Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Perceived Urgency / Priority
              </label>
              <div className="grid grid-cols-4 gap-2">
                {PRIORITIES.map((p) => {
                  const isSelected = priority === p
                  const colors = PRIORITY_COLORS[p] || {}
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                        isSelected
                          ? `${colors.bg || 'bg-slate-900'} ${colors.text || 'text-white'} border-teal-600 ring-2 ring-teal-500/30`
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {p}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Detailed Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the severity, how long it has been persistent, danger to pedestrians or vehicles..."
              className="w-full p-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 placeholder:text-slate-400"
              required
            />
          </div>
        </div>

        {/* Section 2: Precise Geotagging & Map */}
        <div className="space-y-5 pt-6 border-t border-slate-100">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            2. Location Geotagging
          </h2>

          <Input
            label="Street Address / Landmark"
            type="text"
            icon={MapPin}
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
            placeholder="e.g. Opposite State Bank of India, SV Road, Bandra West"
            helperText="Local landmark helps municipal ground teams locate the exact spot"
            required
          />

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Pinpoint on Map (GPS coordinates auto-recorded)
            </label>
            <LocationPicker
              value={coords}
              onChange={(lat, lng) => setCoords({ lat, lng })}
            />
            <div className="mt-2 text-right">
              <span className="text-[11px] font-mono text-slate-400">
                Selected GPS: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
              </span>
            </div>
          </div>
        </div>

        {/* Section 3: Photographic Evidence */}
        <div className="space-y-4 pt-6 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              3. Photographic Proof ({images.length}/5)
            </h2>
            <span className="text-xs text-slate-400 font-medium">JPEG, PNG, WebP up to 5MB</span>
          </div>

          {/* Dropzone */}
          <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 hover:border-teal-500 rounded-2xl bg-slate-50 hover:bg-teal-50/20 cursor-pointer transition-colors">
            <UploadCloud className="w-8 h-8 text-slate-400 mb-2" />
            <span className="text-sm font-semibold text-slate-700">
              Click or drag photos to upload
            </span>
            <span className="text-xs text-slate-400 mt-0.5">
              Images will be stored in secure Cloudinary storage
            </span>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>

          {/* Previews Grid */}
          {previews.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
              {previews.map((src, idx) => (
                <div
                  key={idx}
                  className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 group bg-slate-100"
                >
                  <img src={src} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute top-1.5 right-1.5 p-1 bg-slate-900/80 hover:bg-red-600 text-white rounded-full transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Action */}
        <div className="pt-6 border-t border-slate-100 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate('/dashboard')}
            disabled={loading}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="secondary"
            size="lg"
            loading={loading}
            icon={ArrowRight}
            iconRight
          >
            Submit Grievance
          </Button>
        </div>
      </form>
    </div>
  )
}


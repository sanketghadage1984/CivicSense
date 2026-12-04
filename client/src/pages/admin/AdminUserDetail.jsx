import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Calendar,
  FileText,
  Shield,
  ArrowRight,
  MapPin,
} from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import ErrorState from '../../components/ui/ErrorState'
import { adminService } from '../../services/adminService'
import { formatDate } from '../../utils/formatters'

export default function AdminUserDetail() {
  const { id } = useParams()
  const [userData, setUserData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function loadCitizen() {
      try {
        setLoading(true)
        setError(null)
        const res = await adminService.getUser(id)
        if (res.data) {
          setUserData(res.data)
        } else {
          setError('Citizen profile not found')
        }
      } catch (err) {
        console.error('Failed to load user detail:', err)
        setError(err.response?.data?.message || 'Failed to load user')
      } finally {
        setLoading(false)
      }
    }

    loadCitizen()
  }, [id])

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Spinner size="lg" message="Loading citizen dossier..." />
      </div>
    )
  }

  if (error || !userData) {
    return (
      <ErrorState
        title="Citizen not found"
        message={error || 'Could not find this citizen in the municipal registry.'}
        action={
          <Link to="/admin/users">
            <Button variant="outline" size="sm" icon={ArrowLeft}>
              Back to Citizens
            </Button>
          </Link>
        }
      />
    )
  }

  const { user, complaints = [] } = userData

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/admin/users"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Citizen Directory</span>
        </Link>
      </div>

      {/* Citizen Profile Card */}
      <div className="bg-slate-950 p-6 sm:p-8 rounded-3xl border border-slate-800 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center text-2xl font-black uppercase">
            {user.name?.charAt(0) || 'U'}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-white">{user.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-500/10 text-teal-400 border border-teal-500/20">
                {user.role}
              </span>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-slate-500" />
              <span>{user.email}</span>
              {user.phone && (
                <>
                  <span>•</span>
                  <Phone className="w-3.5 h-3.5 text-slate-500" />
                  <span>{user.phone}</span>
                </>
              )}
            </p>
            <p className="text-[11px] text-slate-500 font-mono">
              Supabase UID: {user.supabaseUserId}
            </p>
          </div>
        </div>

        <div className="bg-slate-900 px-6 py-4 rounded-2xl border border-slate-800 text-center w-full md:w-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Complaints Submitted
          </span>
          <span className="text-3xl font-black text-amber-400 font-mono">
            {complaints.length}
          </span>
        </div>
      </div>

      {/* Complaints History by Citizen */}
      <div className="bg-slate-950 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-5 text-white">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="font-bold text-white text-lg">Grievances Filed by Citizen</h3>
            <p className="text-xs text-slate-400">All municipal reports submitted by {user.name}</p>
          </div>
        </div>

        {complaints.length === 0 ? (
          <p className="text-xs text-slate-500 italic py-4">No complaints submitted by this user.</p>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {complaints.map((c) => (
              <div
                key={c._id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-900/40 px-2 rounded-xl transition-colors"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      {c.complaintId}
                    </span>
                    <Badge status={c.status} size="xs" />
                    {c.priority && <Badge priority={c.priority} size="xs" />}
                    <span className="text-xs text-slate-400">{c.category}</span>
                  </div>
                  <h4 className="font-bold text-white text-sm truncate">{c.title}</h4>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1 truncate max-w-xs">
                      <MapPin className="w-3 h-3" />
                      <span className="truncate">{c.locationName}</span>
                    </span>
                    <span>•</span>
                    <span>{formatDate(c.createdAt)}</span>
                  </div>
                </div>

                <Link
                  to={`/admin/complaints/${c._id}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-400 font-semibold text-xs border border-slate-800 self-end sm:self-auto shrink-0"
                >
                  <span>Manage</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}


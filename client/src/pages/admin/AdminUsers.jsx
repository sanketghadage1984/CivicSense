import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Users, Search, ArrowRight, Mail, Phone, Calendar, ShieldCheck } from 'lucide-react'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import Pagination from '../../components/ui/Pagination'
import { adminService } from '../../services/adminService'
import { formatDate } from '../../utils/formatters'
import { useDebounce } from '../../hooks/useDebounce'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 15, totalPages: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const debouncedSearch = useDebounce(search, 400)

  useEffect(() => {
    async function loadUsers() {
      try {
        setLoading(true)
        const res = await adminService.getUsers({
          page,
          limit: 15,
          search: debouncedSearch || undefined,
        })
        setUsers(res.data || [])
        if (res.pagination) {
          setPagination(res.pagination)
        }
      } catch (err) {
        console.error('Failed to load citizens directory:', err)
      } finally {
        setLoading(false)
      }
    }

    loadUsers()
  }, [page, debouncedSearch])

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
            <Users className="w-7 h-7 text-amber-400" />
            <span>Citizen Directory & Activity Records</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Registered citizen contributors, contact records, and submitted grievance volumes.
          </p>
        </div>
      </div>

      {/* Search Console */}
      <div className="bg-slate-950 p-4 rounded-3xl border border-slate-800">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search citizens by name, email, or phone number..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-800 bg-slate-900 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Citizens Table */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" message="Loading citizen registry..." />
        </div>
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No citizens found"
          description="No citizen accounts matched your query."
        />
      ) : (
        <div className="space-y-4">
          <div className="bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold">
                    <th className="py-3 px-4">Citizen</th>
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Complaints Filed</th>
                    <th className="py-3 px-4">Joined Date</th>
                    <th className="py-3 px-4 text-right">Activity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-900/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-800 text-amber-400 flex items-center justify-center font-bold text-xs uppercase">
                            {u.name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <p className="font-bold text-white">{u.name}</p>
                            <p className="text-[11px] text-slate-500 font-mono truncate max-w-[140px]">
                              {u.supabaseUserId}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 space-y-0.5">
                        <p className="flex items-center gap-1.5 text-slate-300">
                          <Mail className="w-3 h-3 text-slate-500" />
                          <span>{u.email}</span>
                        </p>
                        {u.phone && (
                          <p className="flex items-center gap-1.5 text-slate-400">
                            <Phone className="w-3 h-3 text-slate-500" />
                            <span>{u.phone}</span>
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                            u.role === 'admin'
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-teal-500/10 text-teal-300 border border-teal-500/20'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-slate-200">
                        {u.complaintCount ?? 0}
                      </td>

                      <td className="py-3.5 px-4 text-slate-400">{formatDate(u.createdAt)}</td>

                      <td className="py-3.5 px-4 text-right">
                        <Link
                          to={`/admin/users/${u._id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-400 font-semibold text-xs border border-slate-800 transition-colors"
                        >
                          <span>Dossier</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex justify-center pt-4">
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                totalItems={pagination.total}
                onPageChange={(p) => setPage(p)}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}


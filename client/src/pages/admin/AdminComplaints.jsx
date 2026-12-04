import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ClipboardList,
  Search,
  Filter,
  ArrowRight,
  MapPin,
  Calendar,
  Building2,
  SlidersHorizontal,
} from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import Pagination from '../../components/ui/Pagination'
import { adminService } from '../../services/adminService'
import { CATEGORIES, STATUSES, PRIORITIES, DEPARTMENTS } from '../../utils/constants'
import { formatDate } from '../../utils/formatters'
import { useDebounce } from '../../hooks/useDebounce'

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 15, totalPages: 1, total: 0 })
  const [loading, setLoading] = useState(true)

  // Filters
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [department, setDepartment] = useState('')
  const [page, setPage] = useState(1)

  const debouncedSearch = useDebounce(search, 400)

  useEffect(() => {
    async function loadComplaints() {
      try {
        setLoading(true)
        const res = await adminService.getComplaints({
          page,
          limit: 15,
          search: debouncedSearch || undefined,
          category: category || undefined,
          status: status || undefined,
          priority: priority || undefined,
          department: department || undefined,
        })
        setComplaints(res.data || [])
        if (res.pagination) {
          setPagination(res.pagination)
        }
      } catch (err) {
        console.error('Failed to load admin complaints:', err)
      } finally {
        setLoading(false)
      }
    }

    loadComplaints()
  }, [page, debouncedSearch, category, status, priority, department])

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
            <ClipboardList className="w-7 h-7 text-amber-400" />
            <span>Complaint Triage & Lifecycle Management</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Assign municipal departments, review evidence, dispatch field crews, and publish photo resolutions.
          </p>
        </div>
      </div>

      {/* Filter and Search Console */}
      <div className="bg-slate-950 p-5 rounded-3xl border border-slate-800 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search complaints by ID, title, keyword, or landmark..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-800 bg-slate-900 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {/* Category */}
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value)
              setPage(1)
            }}
            className="py-2 px-3 rounded-xl border border-slate-800 bg-slate-900 text-xs font-semibold text-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Status */}
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setPage(1)
            }}
            className="py-2 px-3 rounded-xl border border-slate-800 bg-slate-900 text-xs font-semibold text-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {/* Priority */}
          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value)
              setPage(1)
            }}
            className="py-2 px-3 rounded-xl border border-slate-800 bg-slate-900 text-xs font-semibold text-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          {/* Department */}
          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value)
              setPage(1)
            }}
            className="py-2 px-3 rounded-xl border border-slate-800 bg-slate-900 text-xs font-semibold text-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Complaints Table */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" message="Loading municipal records..." />
        </div>
      ) : complaints.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No complaints found"
          description="No complaints matched your search filter criteria."
        />
      ) : (
        <div className="space-y-4">
          <div className="bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold">
                    <th className="py-3 px-4">Ticket</th>
                    <th className="py-3 px-4">Title & Citizen</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {complaints.map((c) => (
                    <tr key={c._id} className="hover:bg-slate-900/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-300">
                        {c.complaintId}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-white max-w-xs truncate">{c.title}</p>
                        <p className="text-[11px] text-slate-400 truncate">
                          By: {c.userId?.name || 'Citizen'}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">{c.category}</td>
                      <td className="py-3.5 px-4">
                        {c.assignedDepartment ? (
                          <span className="font-medium text-amber-400">
                            {c.assignedDepartment}
                          </span>
                        ) : (
                          <span className="text-slate-500 italic">Unassigned</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge status={c.status} size="xs" />
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge priority={c.priority} size="xs" />
                      </td>
                      <td className="py-3.5 px-4 text-slate-400">{formatDate(c.createdAt)}</td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          to={`/admin/complaints/${c._id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 font-semibold text-xs transition-colors"
                        >
                          <span>Manage</span>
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


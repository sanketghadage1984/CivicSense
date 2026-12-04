import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  FileText,
  Search,
  Filter,
  PlusCircle,
  ThumbsUp,
  MapPin,
  Calendar,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import Pagination from '../../components/ui/Pagination'
import { complaintService } from '../../services/complaintService'
import { CATEGORIES, STATUSES } from '../../utils/constants'
import { formatDate } from '../../utils/formatters'
import { useDebounce } from '../../hooks/useDebounce'

export default function MyReports() {
  const [complaints, setComplaints] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalPages: 1, total: 0 })
  const [loading, setLoading] = useState(true)

  // Filters
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)

  const debouncedSearch = useDebounce(search, 400)

  useEffect(() => {
    async function loadMyComplaints() {
      try {
        setLoading(true)
        const res = await complaintService.getMyComplaints({
          page,
          limit: 10,
          search: debouncedSearch || undefined,
          category: category || undefined,
          status: status || undefined,
        })
        setComplaints(res.data || [])
        if (res.pagination) {
          setPagination(res.pagination)
        }
      } catch (err) {
        console.error('Failed to load my reports:', err)
      } finally {
        setLoading(false)
      }
    }

    loadMyComplaints()
  }, [page, debouncedSearch, category, status])

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 flex items-center gap-2">
            <FileText className="w-7 h-7 text-teal-600" />
            My Reported Grievances
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review and track the real-time resolution status of all your filed complaints.
          </p>
        </div>

        <Link to="/dashboard/report">
          <Button variant="secondary" size="sm" icon={PlusCircle}>
            Report New Issue
          </Button>
        </Link>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search reports..."
              className="w-full pl-10 pr-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value)
                setPage(1)
              }}
              className="w-full py-2 px-3 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value)
                setPage(1)
              }}
              className="w-full py-2 px-3 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">All Statuses</option>
              {STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Complaints List / Table */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" message="Loading your submitted grievances..." />
        </div>
      ) : complaints.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No grievances found"
          description={
            search || category || status
              ? 'No complaints matched your search filter criteria.'
              : "You haven't filed any civic complaints yet. Submit a report to get started!"
          }
          action={
            <Link to="/dashboard/report">
              <Button variant="secondary" size="sm" icon={PlusCircle}>
                File Your First Grievance
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
            <div className="divide-y divide-slate-100">
              {complaints.map((item) => (
                <Link
                  key={item._id}
                  to={`/dashboard/complaints/${item.complaintId || item._id}`}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors block group"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500 px-2 py-0.5 bg-slate-100 rounded">
                        {item.complaintId || 'CS-LOCAL'}
                      </span>
                      <Badge status={item.status} size="xs" />
                      {item.priority && <Badge priority={item.priority} size="xs" />}
                      <span className="text-xs text-slate-400 font-medium">{item.category}</span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-base group-hover:text-teal-700 transition-colors">
                      {item.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                      <span className="flex items-center gap-1 max-w-[250px] truncate">
                        <MapPin className="w-3.5 h-3.5" />
                        <span className="truncate">{item.locationName}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{formatDate(item.createdAt)}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 self-end sm:self-auto shrink-0">
                    <div className="flex items-center gap-1 text-xs font-semibold text-slate-500">
                      <ThumbsUp className="w-3.5 h-3.5 text-teal-600" />
                      <span>{item.supportCount || 0}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-100 text-slate-600 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </Link>
              ))}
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


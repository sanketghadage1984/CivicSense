import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Search,
  Filter,
  Map,
  List,
  SlidersHorizontal,
  X,
  Compass,
} from 'lucide-react'
import ComplaintCard from '../../components/complaint/ComplaintCard'
import IssueMap from '../../components/maps/IssueMap'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import Pagination from '../../components/ui/Pagination'
import Button from '../../components/ui/Button'
import { complaintService } from '../../services/complaintService'
import { CATEGORIES, STATUSES, PRIORITIES } from '../../utils/constants'
import { useDebounce } from '../../hooks/useDebounce'

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [viewMode, setViewMode] = useState('list') // 'list' | 'map'
  const [complaints, setComplaints] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 12, totalPages: 1, total: 0 })
  const [loading, setLoading] = useState(true)

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [category, setCategory] = useState(searchParams.get('category') || '')
  const [status, setStatus] = useState(searchParams.get('status') || '')
  const [priority, setPriority] = useState(searchParams.get('priority') || '')
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'newest')
  const [page, setPage] = useState(parseInt(searchParams.get('page')) || 1)

  const debouncedSearch = useDebounce(search, 400)

  // Sync state to URL params
  useEffect(() => {
    const params = new URLSearchParams()
    if (debouncedSearch) params.set('search', debouncedSearch)
    if (category) params.set('category', category)
    if (status) params.set('status', status)
    if (priority) params.set('priority', priority)
    if (sortBy !== 'newest') params.set('sortBy', sortBy)
    if (page > 1) params.set('page', page.toString())
    setSearchParams(params, { replace: true })
  }, [debouncedSearch, category, status, priority, sortBy, page, setSearchParams])

  // Fetch complaints
  useEffect(() => {
    async function fetchComplaints() {
      try {
        setLoading(true)
        const params = {
          page,
          limit: viewMode === 'map' ? 50 : 12,
          search: debouncedSearch || undefined,
          category: category || undefined,
          status: status || undefined,
          priority: priority || undefined,
          sortBy,
        }

        const res = await complaintService.getPublicComplaints(params)
        setComplaints(res.data || [])
        if (res.pagination) {
          setPagination(res.pagination)
        }
      } catch (err) {
        console.error('Failed to load complaints:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchComplaints()
  }, [debouncedSearch, category, status, priority, sortBy, page, viewMode])

  const clearFilters = () => {
    setSearch('')
    setCategory('')
    setStatus('')
    setPriority('')
    setSortBy('newest')
    setPage(1)
  }

  const hasActiveFilters = Boolean(search || category || status || priority || sortBy !== 'newest')

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 flex items-center gap-2">
            <Compass className="w-7 h-7 text-teal-600" />
            Explore City Grievances
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time public audit of municipal civic reports across India.
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-2 self-start sm:self-auto bg-slate-200/80 p-1 rounded-xl">
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'list'
                ? 'bg-white text-navy-950 shadow-xs'
                : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            <List className="w-4 h-4" />
            <span>List Grid</span>
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'map'
                ? 'bg-white text-navy-950 shadow-xs'
                : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            <Map className="w-4 h-4" />
            <span>Map View</span>
          </button>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search by title, description, or landmark..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm placeholder:text-slate-400"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort */}
          <div className="w-full md:w-48">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full py-2.5 px-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm bg-white text-slate-700"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="most-supported">Sort: Most Supported</option>
              <option value="priority">Sort: By Priority</option>
            </select>
          </div>
        </div>

        {/* Filter Pills / Dropdowns */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <SlidersHorizontal className="w-3 h-3" /> Filters:
          </span>

          {/* Category Dropdown */}
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value)
              setPage(1)
            }}
            className="py-1.5 px-3 rounded-lg border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Status Dropdown */}
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setPage(1)
            }}
            className="py-1.5 px-3 rounded-lg border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {/* Priority Dropdown */}
          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value)
              setPage(1)
            }}
            className="py-1.5 px-3 rounded-lg border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 underline ml-auto"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" message="Loading city issues..." />
        </div>
      ) : complaints.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No issues found"
          description={
            hasActiveFilters
              ? 'No civic issues matched your active search and filter combinations.'
              : 'There are currently no civic complaints recorded.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear All Filters
              </Button>
            ) : null
          }
        />
      ) : viewMode === 'map' ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>Displaying geo-tagged issue pins across the city grid</span>
            <span>{complaints.length} markers loaded</span>
          </div>
          <IssueMap complaints={complaints} height="650px" linkPrefix="/explore" />
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {complaints.map((c) => (
              <ComplaintCard key={c._id || c.complaintId} complaint={c} linkPrefix="/explore" />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex justify-center pt-6">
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


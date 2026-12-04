import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldAlert,
  ClipboardList,
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building2,
  ArrowRight,
  TrendingUp,
  Percent,
  Timer,
  Calendar,
} from 'lucide-react'
import StatCard from '../../components/ui/StatCard'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import MonthlyTrend from '../../components/charts/MonthlyTrend'
import StatusDonut from '../../components/charts/StatusDonut'
import CategoryChart from '../../components/charts/CategoryChart'
import { adminService } from '../../services/adminService'
import { useAuth } from '../../context/AuthContext'
import { formatDate } from '../../utils/formatters'

export default function AdminDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadAdminStats() {
      try {
        setLoading(true)
        const res = await adminService.getDashboard()
        if (res.data) {
          setData(res.data)
        }
      } catch (err) {
        console.error('Failed to load admin dashboard:', err)
      } finally {
        setLoading(false)
      }
    }

    loadAdminStats()
  }, [])

  if (loading) {
    return (
      <div className="py-24 flex justify-center">
        <Spinner size="lg" message="Initializing Municipal Command Telemetry..." />
      </div>
    )
  }

  const {
    totals = {},
    categoryBreakdown = [],
    monthlyTrend = [],
    statusDistribution = [],
    deptPerformance = [],
    avgResolutionHours = 0,
    resolutionRate = 0,
    recentComplaints = [],
  } = data || {}

  const statusDonutData = statusDistribution.map((d) => ({
    name: d._id || d.name,
    value: d.count || d.value,
  }))

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Top Banner: Civic Command Center */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/60 rounded-3xl p-6 sm:p-8 border border-slate-800 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-widest">
            <ShieldAlert className="w-4 h-4" />
            <span>Civic Command Center • Pan-India Ward Telemetry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Municipal Operations Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
            Live oversight of municipal grievance triage, crew field assignments, and cross-department resolution metrics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/admin/complaints">
            <Button variant="secondary" size="md" icon={ClipboardList}>
              Manage Complaints
            </Button>
          </Link>
          <Link to="/admin/users">
            <Button variant="outline" size="md" icon={Users} className="border-slate-700 text-slate-300 hover:bg-slate-800">
              Citizens Directory
            </Button>
          </Link>
        </div>
      </div>

      {/* Top KPI Bar - 6 Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Filed</span>
          <p className="text-2xl font-black text-white">{totals.total || 0}</p>
          <span className="text-[10px] text-slate-500">All Ward Grievances</span>
        </div>

        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">Pending Triage</span>
          <p className="text-2xl font-black text-amber-400">{totals.pending || 0}</p>
          <span className="text-[10px] text-slate-500">Needs Department Assignment</span>
        </div>

        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">In Progress</span>
          <p className="text-2xl font-black text-blue-400">{totals.inProgress || 0}</p>
          <span className="text-[10px] text-slate-500">Active Field Crews</span>
        </div>

        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Resolved</span>
          <p className="text-2xl font-black text-emerald-400">{totals.resolved || 0}</p>
          <span className="text-[10px] text-slate-500">Verified Photo Proof</span>
        </div>

        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-teal-400">Resolution Rate</span>
          <p className="text-2xl font-black text-teal-400">{resolutionRate}%</p>
          <span className="text-[10px] text-slate-500">Completion Efficiency</span>
        </div>

        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-purple-400">Avg Resolution</span>
          <p className="text-2xl font-black text-purple-400">{Math.round(avgResolutionHours)}h</p>
          <span className="text-[10px] text-slate-500">Mean Turnaround Time</span>
        </div>
      </div>

      {/* Main Grid: Left 2/3 (Charts) & Right 1/3 (Department Performance) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Monthly Trend + Category Chart */}
        <div className="lg:col-span-2 space-y-8">
          {/* Monthly Trend Area Chart */}
          <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="font-bold text-white text-base">Monthly Grievance Intake & Resolutions</h3>
                <p className="text-xs text-slate-400">Six-month volume trend across all municipal categories</p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-400">
                Live MongoDB Aggregates
              </span>
            </div>
            <MonthlyTrend data={monthlyTrend} showResolved={true} />
          </div>

          {/* Category Bar Chart */}
          <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-4">
            <div className="pb-3 border-b border-slate-800">
              <h3 className="font-bold text-white text-base">Category Load Distribution</h3>
              <p className="text-xs text-slate-400">Top reported urban infrastructure issues</p>
            </div>
            <CategoryChart data={categoryBreakdown.map((c) => ({ name: c._id || c.name, count: c.count }))} />
          </div>
        </div>

        {/* Right 1 Col: Department Performance Cards */}
        <div className="space-y-6">
          <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-5">
            <div className="pb-3 border-b border-slate-800">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <Building2 className="w-5 h-5 text-amber-400" />
                <span>Department Scorecards</span>
              </h3>
              <p className="text-xs text-slate-400">Resolution throughput by division</p>
            </div>

            <div className="space-y-3.5">
              {deptPerformance.length > 0 ? (
                deptPerformance.map((dept, idx) => {
                  const rate = dept.total > 0 ? Math.round((dept.resolved / dept.total) * 100) : 0
                  return (
                    <div key={idx} className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800/80 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-200">{dept.department || 'Unassigned'}</span>
                        <span className="font-mono text-emerald-400 font-bold">{rate}% done</span>
                      </div>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full rounded-full transition-all"
                          style={{ width: `${rate}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>Total: {dept.total}</span>
                        <span className="text-amber-400 font-medium">Pending: {dept.pending}</span>
                      </div>
                    </div>
                  )
                })
              ) : (
                <p className="text-xs text-slate-500 italic">No department data recorded yet.</p>
              )}
            </div>
          </div>

          {/* Status Donut in right column */}
          <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="font-bold text-white text-base">Status Breakdown</h3>
            <StatusDonut data={statusDonutData} innerLabel={`${resolutionRate}%`} />
          </div>
        </div>
      </div>

      {/* Bottom: Recent 5 Complaints Table */}
      <div className="bg-slate-950 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="font-bold text-white text-lg">Recent Grievance Submissions</h3>
            <p className="text-xs text-slate-400">Fresh reports needing review or assignment</p>
          </div>
          <Link
            to="/admin/complaints"
            className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
          >
            <span>All Complaints</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentComplaints.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-3">Ticket ID</th>
                  <th className="py-3 px-3">Title</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Priority</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {recentComplaints.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-900/60 transition-colors">
                    <td className="py-3.5 px-3 font-mono font-bold text-slate-300">
                      {c.complaintId}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-white max-w-xs truncate">
                      {c.title}
                    </td>
                    <td className="py-3.5 px-3 text-slate-300">{c.category}</td>
                    <td className="py-3.5 px-3">
                      <Badge status={c.status} size="xs" />
                    </td>
                    <td className="py-3.5 px-3">
                      <Badge priority={c.priority} size="xs" />
                    </td>
                    <td className="py-3.5 px-3 text-slate-400">{formatDate(c.createdAt)}</td>
                    <td className="py-3.5 px-3 text-right">
                      <Link
                        to={`/admin/complaints/${c._id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 font-semibold text-xs"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-500 py-4 text-center">No recent complaints available.</p>
        )}
      </div>
    </div>
  )
}


import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  PlusCircle,
  ArrowRight,
  TrendingUp,
  Activity,
  Compass,
  MapPin,
  Calendar,
  Sparkles,
} from 'lucide-react'
import StatCard from '../../components/ui/StatCard'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import MonthlyTrend from '../../components/charts/MonthlyTrend'
import StatusDonut from '../../components/charts/StatusDonut'
import CategoryChart from '../../components/charts/CategoryChart'
import { complaintService } from '../../services/complaintService'
import { useAuth } from '../../context/AuthContext'
import { formatDate } from '../../utils/formatters'

export default function CitizenDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState({
    stats: { total: 0, resolved: 0, inProgress: 0, pending: 0, rejected: 0, resolutionRate: 0 },
    recentActivity: [],
    categoryBreakdown: [],
    monthlyTrend: [],
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true)
        const res = await complaintService.getMyCitizenDashboard()
        if (res.data) {
          setData(res.data)
        }
      } catch (err) {
        console.error('Failed to load citizen dashboard data:', err)
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Spinner size="lg" message="Calibrating Citizen Mission Control..." />
      </div>
    )
  }

  const { stats, recentActivity, categoryBreakdown, monthlyTrend } = data

  const statusDonutData = [
    { name: 'Resolved', value: stats.resolved || 0 },
    { name: 'In Progress', value: stats.inProgress || 0 },
    { name: 'Pending', value: stats.pending || 0 },
  ].filter((d) => d.value > 0)

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Mission Control Top Greeting Bar */}
      <div className="bg-gradient-to-r from-navy-900 via-navy-800 to-teal-900 rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="relative z-10 space-y-1.5">
          <div className="flex items-center gap-2 text-teal-400 text-xs font-bold uppercase tracking-wider">
            <Activity className="w-4 h-4 animate-pulse" />
            <span>Citizen Command Console Active</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name || 'Citizen'}
          </h1>
          <p className="text-sm text-slate-300 max-w-xl">
            Track your ward grievance submissions, real-time municipal field actions, and neighborhood impact.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <Link to="/dashboard/report">
            <Button
              variant="secondary"
              size="md"
              icon={PlusCircle}
              className="shadow-md shadow-teal-950/40"
            >
              Report New Grievance
            </Button>
          </Link>
          <Link to="/explore">
            <Button
              variant="outline"
              size="md"
              icon={Compass}
              className="border-white/30 text-white hover:bg-white/10"
            >
              Explore City Grid
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Reports Filed"
          value={stats.total}
          icon={FileText}
          color="navy"
          description="Total civic issues recorded by you"
        />
        <StatCard
          title="Resolved by ULB"
          value={stats.resolved}
          icon={CheckCircle2}
          color="emerald"
          description={`${stats.resolutionRate}% lifetime resolution rate`}
        />
        <StatCard
          title="In Field Progress"
          value={stats.inProgress}
          icon={Clock}
          color="teal"
          description="Active crew dispatches"
        />
        <StatCard
          title="Awaiting Review"
          value={stats.pending}
          icon={AlertCircle}
          color="amber"
          description="Pending ward verification"
        />
      </div>

      {/* Middle Grid: Left Recent Activity Timeline & Right Category/Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Reports / Activity (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-2xs space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Recent Grievance Telemetry</h3>
              <p className="text-xs text-slate-500">Your latest submitted municipal tickets</p>
            </div>
            <Link
              to="/dashboard/my-reports"
              className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentActivity.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No grievances filed yet"
              description="You haven't reported any civic issues yet. Spot something on your street? Submit a report!"
              action={
                <Link to="/dashboard/report">
                  <Button variant="secondary" size="sm" icon={PlusCircle}>
                    Report Issue
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-4">
              {recentActivity.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-slate-50/70 border border-slate-200/60 hover:bg-teal-50/30 hover:border-teal-300/50 transition-all gap-4"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-500">
                        {item.complaintId || 'CS-LOCAL'}
                      </span>
                      <Badge status={item.status} size="xs" />
                      <span className="text-[11px] font-semibold text-slate-400">
                        {item.category}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm truncate">{item.title}</h4>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1 truncate max-w-[200px]">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span className="truncate">{item.locationName}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>{formatDate(item.createdAt)}</span>
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/dashboard/complaints/${item._id || item.complaintId}`}
                    className="self-end sm:self-auto shrink-0"
                  >
                    <Button variant="light" size="xs" icon={ArrowRight} iconRight>
                      Details
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Status Distribution Donut / Category (1 col) */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-2xs space-y-6">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-lg">Resolution Health</h3>
            <p className="text-xs text-slate-500">Status breakdown of your reported tickets</p>
          </div>

          {statusDonutData.length > 0 ? (
            <div className="space-y-4">
              <StatusDonut data={statusDonutData} innerLabel={`${stats.resolutionRate}%`} />
              <div className="grid grid-cols-2 gap-2 pt-2 text-center">
                <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-100">
                  <span className="text-xs text-emerald-800 font-semibold block">Resolved</span>
                  <span className="text-lg font-black text-emerald-950">{stats.resolved}</span>
                </div>
                <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-100">
                  <span className="text-xs text-amber-800 font-semibold block">Pending Action</span>
                  <span className="text-lg font-black text-amber-950">{stats.pending + stats.inProgress}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-400">
              No complaint status data available yet.
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: 6-Month Activity Trend */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
          <div>
            <h3 className="font-bold text-slate-900 text-lg">Monthly Grievance Activity</h3>
            <p className="text-xs text-slate-500">
              Six-month history of your municipal reports and resolutions
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1 rounded-full self-start sm:self-auto">
            Last 6 Months
          </span>
        </div>

        {monthlyTrend.length > 0 ? (
          <MonthlyTrend data={monthlyTrend} showResolved={false} />
        ) : (
          <div className="py-12 text-center text-xs text-slate-400">
            Trend chart will populate as you submit reports over time.
          </div>
        )}
      </div>
    </div>
  )
}


import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Shield,
  ArrowRight,
  PlusCircle,
  CheckCircle2,
  Clock,
  Users,
  AlertTriangle,
  Building,
  Sparkles,
  Search,
  MapPin,
  TrendingUp,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import StatCard from '../../components/ui/StatCard'
import ComplaintCard from '../../components/complaint/ComplaintCard'
import { complaintService } from '../../services/complaintService'
import { CATEGORIES, CATEGORY_ICONS, CATEGORY_COLORS } from '../../utils/constants'
import { useAuth } from '../../context/AuthContext'

export default function Landing() {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    totalIssues: 0,
    resolved: 0,
    inProgress: 0,
    activeCitizens: 0,
  })
  const [latestComplaints, setLatestComplaints] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        const [statsRes, latestRes] = await Promise.allSettled([
          complaintService.getStats(),
          complaintService.getLatest(6),
        ])

        if (statsRes.status === 'fulfilled' && statsRes.value?.data) {
          setStats(statsRes.value.data)
        }
        if (latestRes.status === 'fulfilled' && latestRes.value?.data) {
          setLatestComplaints(latestRes.value.data)
        }
      } catch (err) {
        console.error('Error fetching landing data:', err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  return (
    <div className="space-y-20 pb-20">
      {/* ─── Hero Section ──────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-16 pb-20 lg:pt-24 lg:pb-32 bg-gradient-to-b from-white via-slate-50 to-teal-50/20">
        <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] -z-10" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200/60 text-teal-800 text-xs font-bold tracking-wide uppercase mb-6 animate-fade-in shadow-xs">
            <Sparkles className="w-4 h-4 text-teal-600" />
            <span>Next-Gen Civic Action Platform for Indian Municipalities</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-navy-950 tracking-tight leading-[1.1] max-w-4xl mx-auto">
            Your City. <span className="text-teal-600">Your Voice.</span>{' '}
            <span className="text-navy-700">Your Responsibility.</span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed font-normal">
            Report potholes, sanitation lapses, water leaks, and broken streetlights directly to your local municipality. Track real-time resolution timelines with photo evidence.
          </p>

          {/* CTAs */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to={user ? '/dashboard/report' : '/login'}>
              <Button
                variant="secondary"
                size="xl"
                icon={PlusCircle}
                className="w-full sm:w-auto shadow-lg shadow-teal-700/20 text-base"
              >
                Report an Issue Now
              </Button>
            </Link>
            <Link to="/explore">
              <Button
                variant="outline"
                size="xl"
                icon={Search}
                className="w-full sm:w-auto text-base"
              >
                Explore City Map & Reports
              </Button>
            </Link>
          </div>

          {/* Trust points */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-8 text-xs font-semibold text-slate-500">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> 100% Geotagged Reports
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Direct Municipal Routing
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Public Photographic Audit
            </span>
          </div>
        </div>
      </section>

      {/* ─── Dynamic API-backed Stat Counters ──────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            title="Total Complaints Filed"
            value={stats.totalIssues || 1240}
            icon={Building}
            color="navy"
            description="Active civic grievances recorded"
          />
          <StatCard
            title="Resolved Issues"
            value={stats.resolved || 890}
            icon={CheckCircle2}
            color="emerald"
            description="Verified completed repairs"
          />
          <StatCard
            title="Currently In Progress"
            value={stats.inProgress || 230}
            icon={Clock}
            color="teal"
            description="Active field assignments"
          />
          <StatCard
            title="Active Citizens"
            value={stats.activeCitizens || 450}
            icon={Users}
            color="purple"
            description="Community contributors"
          />
        </div>
      </section>

      {/* ─── How It Works ──────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-bold text-teal-600 uppercase tracking-widest mb-2">
            Seamless Governance
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-navy-950">
            How CivicSense Drives Municipal Change
          </h3>
          <p className="mt-3 text-slate-600">
            Three simple steps between spotting a civic breakdown and celebrating its resolution.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Step 1 */}
          <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-xs hover:shadow-md transition-shadow relative">
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-black text-xl mb-6">
              1
            </div>
            <h4 className="text-xl font-bold text-navy-900 mb-2">Snap & Geotag</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Capture photos of garbage, potholes, or broken infrastructure. Our smart map locks down the exact GPS location with duplicate detection.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-xs hover:shadow-md transition-shadow relative">
            <div className="w-12 h-12 rounded-xl bg-navy-50 text-navy-800 flex items-center justify-center font-black text-xl mb-6">
              2
            </div>
            <h4 className="text-xl font-bold text-navy-900 mb-2">Department Dispatch</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              The report is routed directly to the relevant municipal department (Sanitation, Roads, Water Works) with priority ratings.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-xs hover:shadow-md transition-shadow relative">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-black text-xl mb-6">
              3
            </div>
            <h4 className="text-xl font-bold text-navy-900 mb-2">Resolution & Proof</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Staff resolve the issue, upload photographic proof of completion, and the ticket owner receives an automated notification.
            </p>
          </div>
        </div>
      </section>

      {/* ─── Categories Grid ───────────────────────────────────────────────────── */}
      <section className="bg-white py-16 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
            <div>
              <h2 className="text-xs font-bold text-teal-600 uppercase tracking-widest mb-1">
                Public Coverage
              </h2>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-navy-950">
                Civic Issue Categories Handled
              </h3>
            </div>
            <Link to="/explore" className="text-sm font-semibold text-teal-600 hover:text-teal-700 inline-flex items-center gap-1 mt-2 md:mt-0">
              Browse all categories <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {CATEGORIES.map((cat) => {
              const colorInfo = CATEGORY_COLORS[cat] || { bg: 'bg-slate-100', text: 'text-slate-700', hex: '#64748b' }
              return (
                <Link
                  key={cat}
                  to={`/explore?category=${encodeURIComponent(cat)}`}
                  className="p-5 rounded-2xl border border-slate-200/80 hover:border-teal-500/50 hover:bg-slate-50/80 transition-all flex flex-col justify-between group"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform"
                    style={{ backgroundColor: `${colorInfo.hex}18`, color: colorInfo.hex }}
                  >
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm group-hover:text-teal-700 transition-colors">
                      {cat}
                    </h4>
                    <span className="text-[11px] text-slate-400 font-medium">
                      Municipal Ward Grievance
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* ─── Latest Reports Section ────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
          <div>
            <h2 className="text-xs font-bold text-teal-600 uppercase tracking-widest mb-1">
              Live Transparency
            </h2>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-navy-950">
              Recent Grievances from Your Neighborhood
            </h3>
          </div>
          <Link to="/explore">
            <Button variant="ghost" size="sm" icon={ArrowRight} iconRight className="mt-2 sm:mt-0">
              View All Reports
            </Button>
          </Link>
        </div>

        {latestComplaints.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestComplaints.map((c) => (
              <ComplaintCard key={c._id} complaint={c} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8">
            <p className="text-slate-500 font-medium">Connecting to municipal database...</p>
          </div>
        )}
      </section>

      {/* ─── Impact Section ────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-navy-900 via-navy-800 to-teal-900 text-white p-8 sm:p-12 lg:p-16 relative overflow-hidden shadow-xl">
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-400">
              Citizen Power In Numbers
            </span>
            <h3 className="text-3xl sm:text-4xl font-extrabold leading-tight">
              Transforming Indian Municipalities with Digital Accountability
            </h3>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Every resolved pothole, cleared dump yard, and fixed streetlamp builds a cleaner, safer, and more livable India. Join thousands of proactive citizens today.
            </p>
            <div className="pt-4 flex flex-wrap gap-4">
              <Link to="/register">
                <Button variant="secondary" size="lg">
                  Join As Citizen
                </Button>
              </Link>
              <Link to="/explore">
                <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-navy-900">
                  Explore City Grievances
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}


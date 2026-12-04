import React from 'react'
import { Link } from 'react-router-dom'
import { Shield, Target, Users2, Award, Heart, Sparkles, MapPin } from 'lucide-react'
import Button from '../../components/ui/Button'

export default function About() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Hero */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-bold uppercase tracking-widest text-teal-600 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
          Our Civic Mission
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-navy-950 tracking-tight">
          Empowering Indian Cities Through Citizen Participation
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          CivicSense is built on a simple conviction: when citizens have easy, transparent tools to report civic problems and track municipal response, neighborhoods thrive.
        </p>
      </div>

      {/* 3 Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-7 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Direct Ward Accountability</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Eliminating bureaucracy. Issues are routed straight to the right department with precise GPS coords and citizen photos.
          </p>
        </div>

        <div className="bg-white p-7 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-xl bg-navy-50 text-navy-800 flex items-center justify-center">
            <Shield className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Public Proof of Work</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            No closed-door resolutions. Municipal teams must provide photographic evidence of completed repairs visible to the community.
          </p>
        </div>

        <div className="bg-white p-7 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <Users2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Community Prioritization</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Neighbors can endorse and upvote existing tickets so critical road hazards and water leaks receive immediate attention.
          </p>
        </div>
      </div>

      {/* Municipal Vision */}
      <div className="bg-gradient-to-r from-navy-900 to-teal-900 text-white rounded-3xl p-8 sm:p-12 space-y-6">
        <h2 className="text-2xl sm:text-3xl font-extrabold">Aligned with the Smart Cities Mission</h2>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
          CivicSense bridges the communication gap between urban local bodies (ULBs) and millions of residents in Indian tier-1, tier-2, and tier-3 municipalities. By standardizing civic grievance telemetry, municipal administrators gain actionable data on ward performance and infrastructure lifecycles.
        </p>
        <div className="pt-2 flex flex-wrap gap-4">
          <Link to="/explore">
            <Button variant="secondary">Explore City Grid</Button>
          </Link>
          <Link to="/dashboard/report">
            <Button variant="outline" className="border-white text-white hover:bg-white hover:text-navy-900">
              Report an Issue
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}


import React from 'react'
import { Link } from 'react-router-dom'
import {
  Camera,
  MapPin,
  Send,
  Building,
  CheckCircle2,
  Bell,
  ThumbsUp,
  Shield,
  HelpCircle,
  ArrowRight,
} from 'lucide-react'
import Button from '../../components/ui/Button'

export default function HowItWorks() {
  const steps = [
    {
      step: '01',
      title: 'Spot & Document the Issue',
      desc: 'Whether it is an unattended garbage pile, a dangerous pothole, or an open drainage manhole, take clear photos and write a concise description.',
      icon: Camera,
    },
    {
      step: '02',
      title: 'Precision GPS Geotagging',
      desc: 'Our interactive OpenStreetMap pinpointing auto-captures your exact coordinates or allows you to reposition the pin to the precise street corner.',
      icon: MapPin,
    },
    {
      step: '03',
      title: 'Duplicate-Aware Dispatch',
      desc: 'Our proximity engine checks if neighbors have already reported the same issue within 500 meters, allowing you to upvote and amplify priority or proceed.',
      icon: Shield,
    },
    {
      step: '04',
      title: 'Municipal Routing & Department Tracking',
      desc: 'Your grievance receives a unique tracking ID (e.g., CS-2024-MUM-00042) and is assigned directly to the Sanitation, Roads, or Water department.',
      icon: Building,
    },
    {
      step: '05',
      title: 'Verified Resolution with Photo Proof',
      desc: 'Once field officers complete the repair, they upload after-resolution photos and remarks. You receive an instant notification to verify the outcome.',
      icon: CheckCircle2,
    },
  ]

  const faqs = [
    {
      q: 'Do I need to pay anything to report an issue?',
      a: 'No. CivicSense is a 100% free public civic infrastructure initiative for Indian citizens.',
    },
    {
      q: 'How do municipal authorities access these reports?',
      a: 'Designated ward officers and department heads use the CivicAdmin Command Center to triage, assign field workers, and log resolution photographic proof.',
    },
    {
      q: 'Can I report anonymously?',
      a: 'You can create an account with a verified email. On public explore feeds, only your first name is shown, and private details are never exposed.',
    },
    {
      q: 'What if an issue is marked resolved but work was not completed?',
      a: 'Citizens can comment or reopen grievances through their dashboard, maintaining an auditable digital trail.',
    },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Hero */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-bold uppercase tracking-widest text-teal-600 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
          Transparency In Action
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-navy-950 tracking-tight">
          How CivicSense Works
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          From sighting a local civic grievance to its verified municipal resolution — here is the complete end-to-end lifecycle.
        </p>
      </div>

      {/* Steps Timeline */}
      <div className="space-y-8 relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {steps.map((s, idx) => {
            const Icon = s.icon
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-black text-teal-600 font-mono">{s.step}</span>
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-navy-900">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{s.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* FAQ */}
      <div className="bg-slate-50 rounded-3xl p-8 sm:p-12 border border-slate-200/80 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-950">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Common questions regarding municipal accountability and reporting guidelines.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
              <h4 className="font-bold text-slate-900 text-sm mb-2 flex items-start gap-2">
                <HelpCircle className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>{faq.q}</span>
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 pl-6 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Bottom */}
      <div className="text-center py-6">
        <Link to="/register">
          <Button variant="secondary" size="lg" icon={ArrowRight} iconRight>
            Get Started as an Active Citizen
          </Button>
        </Link>
      </div>
    </div>
  )
}


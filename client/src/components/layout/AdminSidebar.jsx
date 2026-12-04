import React, { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  ArrowLeftRight,
  LogOut,
  Building2,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function AdminSidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, signOut } = useAuth()

  const links = [
    { label: 'Command Center', to: '/admin', icon: LayoutDashboard, exact: true },
    { label: 'Manage Complaints', to: '/admin/complaints', icon: ClipboardList },
    { label: 'Citizen Directory', to: '/admin/users', icon: Users },
  ]

  return (
    <aside
      className={`relative flex flex-col bg-slate-950 text-slate-200 transition-all duration-300 z-30 shrink-0 border-r border-slate-800 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-slate-800">
        <Link to="/admin" className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-slate-950 shadow-md shrink-0">
            <ShieldAlert className="w-5 h-5 font-bold" />
          </div>
          {!collapsed && (
            <div className="truncate">
              <span className="text-lg font-black tracking-tight text-white">
                Civic<span className="text-amber-400">Admin</span>
              </span>
              <span className="block text-[10px] font-bold text-amber-400/90 uppercase tracking-widest -mt-1">
                Municipal Ops
              </span>
            </div>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden md:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Switch to citizen portal pill */}
      {!collapsed && (
        <div className="p-3">
          <Link
            to="/dashboard"
            className="flex items-center justify-between px-3 py-2 text-xs font-semibold rounded-lg bg-slate-800/80 text-slate-300 border border-slate-700 hover:bg-slate-800 transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <ArrowLeftRight className="w-3.5 h-3.5 text-teal-400" />
              Citizen Dashboard
            </span>
            <span className="text-[10px] bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded">
              Exit Ops
            </span>
          </Link>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        <div className={`px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 ${collapsed ? 'text-center' : ''}`}>
          {collapsed ? 'OPS' : 'Municipal Control'}
        </div>
        {links.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                  isActive
                    ? 'bg-amber-600 text-white shadow-md shadow-amber-950/40 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                } ${collapsed ? 'justify-center px-0' : ''}`
              }
              title={collapsed ? item.label : undefined}
            >
              <Icon className="w-5 h-5 shrink-0" />
              {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
            </NavLink>
          )
        })}
      </nav>

      {/* Admin User snippet + Logout */}
      <div className="p-3 border-t border-slate-800 space-y-2">
        <div
          className={`flex items-center gap-3 p-2 rounded-xl bg-slate-900 border border-slate-800 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <div className="w-9 h-9 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-sm shrink-0">
            {user?.name?.charAt(0) || 'A'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name || 'Administrator'}</p>
              <span className="inline-block px-1.5 py-0.2 text-[10px] font-bold uppercase rounded bg-amber-500/20 text-amber-400">
                Official Staff
              </span>
            </div>
          )}
        </div>

        <button
          onClick={() => signOut()}
          className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-300 hover:text-red-400 hover:bg-red-950/30 rounded-xl transition-colors ${
            collapsed ? 'justify-center' : ''
          }`}
          title="Sign Out"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  )
}

